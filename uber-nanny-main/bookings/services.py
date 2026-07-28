from django.db import transaction
from django.db.models import Avg
from django.utils import timezone
from rest_framework import serializers

from .models import Booking, Review, calculate_estimated_hours, calculate_estimated_total


ACTIVE_OVERLAP_STATUSES = (Booking.Status.ACCEPTED, Booking.Status.IN_PROGRESS)


def recalculate_nanny_rating(nanny):
    published = nanny.reviews.filter(status=Review.Status.PUBLISHED)
    aggregate = published.aggregate(average=Avg("rating"))
    nanny.average_rating = aggregate["average"] or 0
    nanny.total_reviews = published.count()
    nanny.save(update_fields=["average_rating", "total_reviews", "updated_at"])


def validate_nanny_availability(nanny, booking_date, start_time, end_time):
    day_of_week = booking_date.strftime("%A").lower()
    availability = nanny.availability_entries.filter(day_of_week=day_of_week).first()
    if availability is None:
        raise serializers.ValidationError({"booking_date": "Nanny is not available on this day."})
    if not availability.is_available:
        raise serializers.ValidationError({"booking_date": "Nanny is marked unavailable on this day."})
    if availability.start_time is None or availability.end_time is None:
        raise serializers.ValidationError({"booking_date": "Nanny availability is missing a time range for this day."})
    if start_time < availability.start_time or end_time > availability.end_time:
        raise serializers.ValidationError({"start_time": "Requested time must fit within the nanny's available hours."})


def overlapping_bookings_queryset(nanny, booking_date, start_time, end_time, exclude_booking=None):
    queryset = Booking.objects.filter(
        nanny=nanny,
        booking_date=booking_date,
        status__in=ACTIVE_OVERLAP_STATUSES,
        start_time__lt=end_time,
        end_time__gt=start_time,
    )
    if exclude_booking is not None:
        queryset = queryset.exclude(pk=exclude_booking.pk)
    return queryset


def validate_no_active_overlap(nanny, booking_date, start_time, end_time, exclude_booking=None):
    if overlapping_bookings_queryset(nanny, booking_date, start_time, end_time, exclude_booking).exists():
        raise serializers.ValidationError("An accepted or in-progress booking already overlaps this time.")


@transaction.atomic
def create_booking(parent, nanny, booking_date, start_time, end_time, parent_notes=""):
    if not nanny.user.is_active or not nanny.user.is_verified:
        raise serializers.ValidationError({"nanny": "Only active verified nannies can receive bookings."})
    validate_nanny_availability(nanny, booking_date, start_time, end_time)
    list(overlapping_bookings_queryset(nanny, booking_date, start_time, end_time).select_for_update())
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
    booking = Booking.objects.select_for_update().select_related("nanny").get(pk=booking.pk)
    if booking.status != Booking.Status.PENDING:
        raise serializers.ValidationError("Only pending bookings can be accepted.")
    if not booking.nanny.user.is_active or not booking.nanny.user.is_verified:
        raise serializers.ValidationError("Only active verified nannies can accept bookings.")
    validate_nanny_availability(booking.nanny, booking.booking_date, booking.start_time, booking.end_time)
    list(
        overlapping_bookings_queryset(
            booking.nanny,
            booking.booking_date,
            booking.start_time,
            booking.end_time,
            exclude_booking=booking,
        ).select_for_update()
    )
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
def cancel_booking(booking):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status not in {Booking.Status.PENDING, Booking.Status.ACCEPTED}:
        raise serializers.ValidationError("Only pending or accepted bookings can be cancelled.")
    booking.status = Booking.Status.CANCELLED
    booking.cancelled_at = timezone.now()
    booking.save()
    return booking


@transaction.atomic
def start_booking(booking):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if booking.status != Booking.Status.ACCEPTED:
        raise serializers.ValidationError("Only accepted bookings can be started.")
    booking.status = Booking.Status.IN_PROGRESS
    booking.started_at = timezone.now()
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
