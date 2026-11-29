import logging
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import serializers

from bookings.models import Booking

from .models import Block, BookingCheck, Report, SOSAlert

logger = logging.getLogger(__name__)

MAX_PIN_ATTEMPTS = 5
PIN_LOCK = timedelta(minutes=15)
# Without a parent's confirmation, a payout waits this long so that problems can be reported first.
CHECKOUT_WINDOW = timedelta(hours=24)
SOS_REPEAT_WINDOW = timedelta(minutes=2)
MAX_OPEN_REPORTS_PER_BOOKING = 3


def check_record(booking):
    record, _ = BookingCheck.objects.get_or_create(booking=booking)
    return record


@transaction.atomic
def verify_pin(booking, pin):
    """Return an error message, or None if the PIN is right.

    This returns rather than raises so that the count of failed attempts is saved.
    """
    record = BookingCheck.objects.select_for_update().get(pk=check_record(booking).pk)
    now = timezone.now()
    if record.locked_until and record.locked_until > now:
        return "Too many wrong PINs. Wait 15 minutes and try again."
    if not pin:
        return "Ask the parent for the 4-digit arrival PIN."
    if secrets.compare_digest(record.pin.encode(), pin.encode()):
        record.failed_attempts = 0
        record.locked_until = None
        record.save(update_fields=["failed_attempts", "locked_until"])
        return None
    record.failed_attempts += 1
    message = "That PIN is not correct."
    if record.failed_attempts >= MAX_PIN_ATTEMPTS:
        record.failed_attempts = 0
        record.locked_until = now + PIN_LOCK
        message = "Too many wrong PINs. Wait 15 minutes and try again."
    record.save(update_fields=["failed_attempts", "locked_until"])
    return message


@transaction.atomic
def confirm_checkout(booking):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.COMPLETED:
        raise serializers.ValidationError({"detail": "Check-out can be confirmed once the booking is completed."})
    record = check_record(booking)
    if record.checkout_confirmed_at is None:
        record.checkout_confirmed_at = timezone.now()
        record.save(update_fields=["checkout_confirmed_at"])
    return record


def payout_blocker(booking):
    """Why a nanny cannot be paid out for a booking yet, or None."""
    if booking.reports.filter(status=Report.Status.OPEN).exists():
        return "Resolve the open report on this booking first."
    if booking.sos_alerts.filter(resolved_at__isnull=True).exists():
        return "Resolve the open SOS alert on this booking first."
    confirmed = BookingCheck.objects.filter(booking=booking, checkout_confirmed_at__isnull=False).exists()
    if not confirmed and booking.completed_at and timezone.now() < booking.completed_at + CHECKOUT_WINDOW:
        return "Waiting for the parent to confirm check-out, or for 24 hours after completion."
    return None


def blocked_user_ids(user):
    """Everyone this user has blocked or been blocked by."""
    pairs = Block.objects.filter(Q(blocker=user) | Q(blocked=user)).values_list("blocker_id", "blocked_id")
    return {other for pair in pairs for other in pair if other != user.id}


def is_blocked(first, second):
    return Block.objects.filter(
        Q(blocker=first, blocked=second) | Q(blocker=second, blocked=first)
    ).exists()


def other_participant(booking, user):
    return booking.nanny.user if booking.parent.user_id == user.id else booking.parent.user


def can_raise_sos(booking):
    if booking.status in {Booking.Status.ACCEPTED, Booking.Status.IN_PROGRESS}:
        return True
    return bool(
        booking.status == Booking.Status.COMPLETED
        and booking.completed_at
        and timezone.now() < booking.completed_at + CHECKOUT_WINDOW
    )


@transaction.atomic
def raise_sos(booking, user, latitude=None, longitude=None, note=""):
    # Lock the booking so repeated taps produce one alert.
    Booking.objects.select_for_update().get(pk=booking.pk)
    if not can_raise_sos(booking):
        raise serializers.ValidationError({"detail": "SOS is available only for a current booking."})
    recent = SOSAlert.objects.filter(
        booking=booking,
        raised_by=user,
        resolved_at__isnull=True,
        created_at__gte=timezone.now() - SOS_REPEAT_WINDOW,
    ).first()
    if recent:
        if latitude is not None and recent.latitude is None:
            recent.latitude, recent.longitude = latitude, longitude
            recent.save(update_fields=["latitude", "longitude"])
        return recent
    alert = SOSAlert.objects.create(
        booking=booking, raised_by=user, latitude=latitude, longitude=longitude, note=note
    )
    transaction.on_commit(lambda: notify_staff(alert))
    return alert


def notify_staff(alert):
    recipients = list(
        get_user_model().objects.filter(is_staff=True, is_active=True).values_list("email", flat=True)
    )
    if not recipients:
        logger.error("SOS alert %s has no staff member to notify.", alert.pk)
        return
    position = f"{alert.latitude}, {alert.longitude}" if alert.latitude is not None else "not shared"
    user = alert.raised_by
    try:
        send_mail(
            f"SOS on booking #{alert.booking_id}",
            f"{user.first_name} {user.last_name} ({user.role}, {user.phone_number or 'no phone'}) raised an SOS.\n"
            f"Location: {position}\nNote: {alert.note or 'none'}\n\n"
            f"Open the admin dashboard: {settings.FRONTEND_URL.rstrip('/')}/admin",
            settings.DEFAULT_FROM_EMAIL,
            recipients,
        )
    except Exception:
        logger.exception("SOS email for alert %s could not be sent.", alert.pk)


@transaction.atomic
def file_report(booking, reporter, category, details, block=False):
    Booking.objects.select_for_update().get(pk=booking.pk)
    open_reports = booking.reports.filter(reporter=reporter, status=Report.Status.OPEN).count()
    if open_reports >= MAX_OPEN_REPORTS_PER_BOOKING:
        raise serializers.ValidationError({"detail": "You already have open reports on this booking."})
    reported = other_participant(booking, reporter)
    report = Report.objects.create(
        booking=booking, reporter=reporter, reported=reported, category=category, details=details
    )
    if block:
        block_user(reporter, reported)
    return report


@transaction.atomic
def block_user(blocker, blocked):
    from care.models import Offer

    block, _ = Block.objects.get_or_create(blocker=blocker, blocked=blocked)
    pair = (blocker.id, blocked.id)
    Offer.objects.filter(
        status=Offer.Status.PENDING,
        request__parent__user_id__in=pair,
        nanny__user_id__in=pair,
    ).update(status=Offer.Status.DECLINED, updated_at=timezone.now())
    return block
