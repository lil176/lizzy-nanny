from datetime import timedelta

from django.db import transaction
from django.db.models import Avg
from django.utils import timezone
from rest_framework import serializers

from profiles.models import NannyProfile
from safety.services import is_blocked

from .models import Booking, Payment, Review, calculate_estimated_hours, calculate_estimated_total, shift_interval


ACTIVE_OVERLAP_STATUSES = (Booking.Status.ACCEPTED, Booking.Status.IN_PROGRESS)
START_GRACE_PERIOD = timedelta(minutes=30)


def recalculate_nanny_rating(nanny):
    published = nanny.reviews.filter(status=Review.Status.PUBLISHED)
    aggregate = published.aggregate(average=Avg("rating"))
    nanny.average_rating = aggregate["average"] or 0
    nanny.total_reviews = published.count()
    nanny.save(update_fields=["average_rating", "total_reviews", "updated_at"])


def current_time():
    return timezone.now()


def lock_nanny(nanny_id):
    """Serialise booking changes for one nanny, so two overlapping requests cannot both pass the check."""
    NannyProfile.objects.select_for_update().get(pk=nanny_id)


def validate_nanny_availability(nanny, booking_date, start_time, end_time):
    start, end = shift_interval(booking_date, start_time, end_time)
    entries = {entry.day_of_week: entry for entry in nanny.availability_entries.all()}

    # The previous day counts too, because an overnight window can run into the booking date.
    for day in (booking_date, booking_date - timedelta(days=1)):
        entry = entries.get(day.strftime("%A").lower())
        if entry is None or not entry.is_available or entry.start_time is None or entry.end_time is None:
            continue
        window_start, window_end = shift_interval(day, entry.start_time, entry.end_time)
        if window_start <= start and end <= window_end:
            return

    availability = entries.get(booking_date.strftime("%A").lower())
    if availability is None:
        raise serializers.ValidationError({"booking_date": "Nanny is not available on this day."})
    if not availability.is_available:
        raise serializers.ValidationError({"booking_date": "Nanny is marked unavailable on this day."})
    if availability.start_time is None or availability.end_time is None:
        raise serializers.ValidationError({"booking_date": "Nanny availability is missing a time range for this day."})
    raise serializers.ValidationError({"start_time": "Requested time must fit within the nanny's available hours."})


def validate_no_active_overlap(nanny, booking_date, start_time, end_time, exclude_booking=None):
    start, end = shift_interval(booking_date, start_time, end_time)
    nearby = Booking.objects.filter(
        nanny=nanny,
        status__in=ACTIVE_OVERLAP_STATUSES,
        booking_date__range=(booking_date - timedelta(days=1), booking_date + timedelta(days=1)),
    )
    if exclude_booking is not None:
        nearby = nearby.exclude(pk=exclude_booking.pk)
    for other in nearby:
        other_start, other_end = other.scheduled_interval
        if other_start < end and start < other_end:
            raise serializers.ValidationError("An accepted or in-progress booking already overlaps this time.")


@transaction.atomic
def create_booking(parent, nanny, booking_date, start_time, end_time, parent_notes=""):
    if not nanny.user.is_active or not nanny.user.is_verified:
        raise serializers.ValidationError({"nanny": "Only active verified nannies can receive bookings."})
    if is_blocked(parent.user, nanny.user):
        raise serializers.ValidationError({"nanny": "You cannot book this nanny."})
    lock_nanny(nanny.pk)
    validate_nanny_availability(nanny, booking_date, start_time, end_time)
    validate_no_active_overlap(nanny, booking_date, start_time, end_time)

    hourly_rate = nanny.hourly_rate
    estimated_hours = calculate_estimated_hours(start_time, end_time)
    estimated_total = calculate_estimated_total(hourly_rate, estimated_hours)

    return Booking.objects.create(
        parent=parent,
        nanny=nanny,
        booking_date=booking_date,
        start_time=start_time,
        end_time=end_time,
        hourly_rate=hourly_rate,
        estimated_hours=estimated_hours,
        estimated_total=estimated_total,
        parent_notes=parent_notes,
    )


@transaction.atomic
def accept_booking(booking):
    lock_nanny(booking.nanny_id)
    booking = Booking.objects.select_for_update().select_related("nanny").get(pk=booking.pk)
    if booking.status != Booking.Status.PENDING:
        raise serializers.ValidationError("Only pending bookings can be accepted.")
    if not booking.nanny.user.is_active or not booking.nanny.user.is_verified:
        raise serializers.ValidationError("Only active verified nannies can accept bookings.")
    if is_blocked(booking.parent.user, booking.nanny.user):
        raise serializers.ValidationError("This booking cannot be accepted because one of you has blocked the other.")
    validate_nanny_availability(booking.nanny, booking.booking_date, booking.start_time, booking.end_time)
    validate_no_active_overlap(booking.nanny, booking.booking_date, booking.start_time, booking.end_time, exclude_booking=booking)
    booking.status = Booking.Status.ACCEPTED
    booking.accepted_at = timezone.now()
    booking.save()
    return booking


@transaction.atomic
def reject_booking(booking, notes=""):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.PENDING:
        raise serializers.ValidationError("Only pending bookings can be rejected.")
    booking.status = Booking.Status.REJECTED
    booking.rejected_at = timezone.now()
    booking.nanny_response_notes = notes or ""
    booking.save()
    return booking


@transaction.atomic
def cancel_booking(booking, user, reason=""):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    reason = (reason or "").strip()
    if booking.nanny.user_id == user.id:
        if booking.status != Booking.Status.ACCEPTED:
            raise serializers.ValidationError("A nanny can cancel only an accepted booking that has not started.")
        if not reason:
            raise serializers.ValidationError({"cancellation_reason": "Give a reason for cancelling."})
    elif booking.status not in {Booking.Status.PENDING, Booking.Status.ACCEPTED}:
        raise serializers.ValidationError("Only pending or accepted bookings can be cancelled.")

    payment = Payment.objects.select_for_update().filter(booking=booking).first()
    if payment and payment.status == Payment.Status.SUCCEEDED:
        if payment.payout_status == Payment.PayoutStatus.PAID:
            raise serializers.ValidationError("This booking has already been paid out. Contact support to cancel it.")
        payment.mark_refunded()
        payment.save()

    booking.status = Booking.Status.CANCELLED
    booking.cancelled_at = timezone.now()
    booking.cancelled_by = user
    booking.cancellation_reason = reason
    booking.save()
    return booking


@transaction.atomic
def start_booking(booking, now=None):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.ACCEPTED:
        raise serializers.ValidationError("Only accepted bookings can be started.")
    now = now or current_time()
    start, end = booking.scheduled_interval
    if now < start - START_GRACE_PERIOD:
        minutes = int(START_GRACE_PERIOD.total_seconds() // 60)
        raise serializers.ValidationError(f"This booking can be started from {minutes} minutes before its start time.")
    if now > end:
        raise serializers.ValidationError("This booking's scheduled time has passed, so it can no longer be started.")
    booking.status = Booking.Status.IN_PROGRESS
    booking.started_at = now
    booking.save()
    return booking


@transaction.atomic
def complete_booking(booking):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.IN_PROGRESS:
        raise serializers.ValidationError("Only in-progress bookings can be completed.")
    booking.status = Booking.Status.COMPLETED
    booking.completed_at = timezone.now()
    booking.save()
    return booking
