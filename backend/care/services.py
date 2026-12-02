import math
from datetime import timedelta
from statistics import median

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from bookings.models import Booking, calculate_estimated_hours, calculate_estimated_total, shift_interval
from bookings.services import lock_nanny, validate_no_active_overlap
from profiles.models import NannyProfile
from safety.services import is_blocked

from .models import CareRequest, NannyPresence, Offer

MAX_OPEN_REQUESTS = 3
REQUEST_LIFETIME = timedelta(hours=2)
# "Now" requests may already be a few minutes old by the time the form is sent.
START_TOLERANCE = timedelta(minutes=15)
SEARCH_RADIUS_KM = 25
PRESENCE_LIFETIME = timedelta(minutes=5)
TRACKING_LEAD = timedelta(hours=1)


def distance_km(lat_a, lng_a, lat_b, lng_b):
    lat_a, lng_a, lat_b, lng_b = (math.radians(float(value)) for value in (lat_a, lng_a, lat_b, lng_b))
    chord = (
        math.sin((lat_b - lat_a) / 2) ** 2
        + math.cos(lat_a) * math.cos(lat_b) * math.sin((lng_b - lng_a) / 2) ** 2
    )
    return 6371 * 2 * math.asin(math.sqrt(chord))


def approximate(value):
    """Round a coordinate to about 1 km, for anyone without a booking."""
    return round(float(value), 2)


def fresh_presence():
    return NannyPresence.objects.filter(
        is_online=True,
        latitude__isnull=False,
        longitude__isnull=False,
        updated_at__gte=timezone.now() - PRESENCE_LIFETIME,
        nanny__user__is_active=True,
        nanny__user__is_verified=True,
    )


def suggested_rate():
    rates = list(
        NannyProfile.objects.filter(
            user__is_active=True, user__is_verified=True, hourly_rate__gt=0
        ).values_list("hourly_rate", flat=True)
    )
    return median(rates) if rates else None


@transaction.atomic
def create_request(parent, **data):
    # Lock the parent so parallel submissions cannot exceed the open-request limit.
    type(parent).objects.select_for_update().get(pk=parent.pk)
    start, end = shift_interval(data["booking_date"], data["start_time"], data["end_time"])
    now = timezone.now()
    if start < now - START_TOLERANCE:
        raise serializers.ValidationError({"start_time": "The start time has already passed."})
    open_requests = parent.care_requests.filter(status=CareRequest.Status.OPEN, expires_at__gt=now)
    if open_requests.count() >= MAX_OPEN_REQUESTS:
        raise serializers.ValidationError(
            {"detail": f"You can have at most {MAX_OPEN_REQUESTS} open requests. Cancel one first."}
        )
    # A request lasts two hours, and closes sooner if the start time arrives first.
    expires_at = min(now + REQUEST_LIFETIME, max(start, now + START_TOLERANCE), end)
    return CareRequest.objects.create(parent=parent, expires_at=expires_at, **data)


def _locked_open_request(request_id):
    care_request = CareRequest.objects.select_for_update().get(pk=request_id)
    if not care_request.is_open:
        raise serializers.ValidationError({"detail": "This request is no longer open."})
    return care_request


@transaction.atomic
def submit_offer(request_id, nanny, rate, message=""):
    if not nanny.user.is_active or not nanny.user.is_verified:
        raise serializers.ValidationError({"detail": "Only verified nannies can make offers."})
    care_request = _locked_open_request(request_id)
    if is_blocked(care_request.parent.user, nanny.user):
        raise serializers.ValidationError({"detail": "This request is not available to you."})
    validate_no_active_overlap(nanny, care_request.booking_date, care_request.start_time, care_request.end_time)
    offer = care_request.offers.filter(nanny=nanny).first()
    if offer is None:
        return Offer.objects.create(request=care_request, nanny=nanny, rate=rate, message=message)
    if offer.submissions >= Offer.MAX_SUBMISSIONS:
        raise serializers.ValidationError(
            {"detail": f"You can send at most {Offer.MAX_SUBMISSIONS} offers for one request."}
        )
    offer.rate = rate
    offer.message = message
    offer.status = Offer.Status.PENDING
    offer.submissions += 1
    offer.save()
    return offer


@transaction.atomic
def accept_offer(offer):
    """Turn the agreed offer into an accepted booking at the offered rate."""
    # Same lock order everywhere: request, then nanny.
    care_request = _locked_open_request(offer.request_id)
    lock_nanny(offer.nanny_id)
    offer = Offer.objects.select_for_update().select_related("nanny__user").get(pk=offer.pk)
    if offer.status != Offer.Status.PENDING:
        raise serializers.ValidationError({"detail": "This offer is no longer available."})
    nanny = offer.nanny
    if not nanny.user.is_active or not nanny.user.is_verified:
        raise serializers.ValidationError({"detail": "This nanny can no longer take bookings."})
    if is_blocked(care_request.parent.user, nanny.user):
        raise serializers.ValidationError({"detail": "This offer is no longer available."})
    # Weekly availability is not checked: sending an offer is consent to these hours.
    validate_no_active_overlap(nanny, care_request.booking_date, care_request.start_time, care_request.end_time)

    hours = calculate_estimated_hours(care_request.start_time, care_request.end_time)
    children = "1 child" if care_request.children_count == 1 else f"{care_request.children_count} children"
    # Bookings must be created as pending; the offer and its acceptance then confirm it.
    booking = Booking.objects.create(
        parent=care_request.parent,
        nanny=nanny,
        booking_date=care_request.booking_date,
        start_time=care_request.start_time,
        end_time=care_request.end_time,
        hourly_rate=offer.rate,
        estimated_hours=hours,
        estimated_total=calculate_estimated_total(offer.rate, hours),
        parent_notes=f"{children}. {care_request.notes}".strip(),
    )
    booking.status = Booking.Status.ACCEPTED
    booking.accepted_at = timezone.now()
    booking.save()

    offer.status = Offer.Status.ACCEPTED
    offer.save(update_fields=["status", "updated_at"])
    care_request.offers.filter(status=Offer.Status.PENDING).update(
        status=Offer.Status.DECLINED, updated_at=timezone.now()
    )
    care_request.status = CareRequest.Status.MATCHED
    care_request.booking = booking
    care_request.save(update_fields=["status", "booking", "updated_at"])
    return booking


def tracking_state(booking, now=None):
    """Whether the nanny's exact position may be shown for this booking right now."""
    now = now or timezone.now()
    start, end = booking.scheduled_interval
    if booking.status == Booking.Status.IN_PROGRESS:
        return True, ""
    if booking.status != Booking.Status.ACCEPTED:
        return False, "Tracking is available only for active bookings."
    if now < start - TRACKING_LEAD:
        return False, "Tracking opens one hour before the booking starts."
    if now > end:
        return False, "This booking's scheduled time has passed."
    return True, ""
