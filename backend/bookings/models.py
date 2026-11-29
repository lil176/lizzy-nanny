from datetime import datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP

from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


def shift_interval(shift_date, start_time, end_time):
    """Return aware start and end datetimes. An end earlier than the start falls on the next day."""
    end_date = shift_date + timedelta(days=1) if end_time < start_time else shift_date
    return (
        timezone.make_aware(datetime.combine(shift_date, start_time)),
        timezone.make_aware(datetime.combine(end_date, end_time)),
    )


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        CANCELLED = "cancelled", "Cancelled"
        IN_PROGRESS = "in_progress", "In progress"
        COMPLETED = "completed", "Completed"

    parent = models.ForeignKey("profiles.ParentProfile", on_delete=models.PROTECT, related_name="bookings")
    nanny = models.ForeignKey("profiles.NannyProfile", on_delete=models.PROTECT, related_name="bookings")
    booking_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    hourly_rate = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])
    estimated_hours = models.DecimalField(max_digits=6, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    estimated_total = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])
    parent_notes = models.TextField(blank=True)
    nanny_response_notes = models.TextField(blank=True)
    accepted_at = models.DateTimeField(blank=True, null=True)
    rejected_at = models.DateTimeField(blank=True, null=True)
    cancelled_at = models.DateTimeField(blank=True, null=True)
    started_at = models.DateTimeField(blank=True, null=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    cancelled_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, blank=True, null=True, related_name="cancelled_bookings"
    )
    cancellation_reason = models.TextField(blank=True, max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    ALLOWED_STATUS_TRANSITIONS = {
        (Status.PENDING, Status.ACCEPTED),
        (Status.PENDING, Status.REJECTED),
        (Status.PENDING, Status.CANCELLED),
        (Status.ACCEPTED, Status.CANCELLED),
        (Status.ACCEPTED, Status.IN_PROGRESS),
        (Status.IN_PROGRESS, Status.COMPLETED),
    }

    class Meta:
        ordering = ["booking_date", "start_time", "-created_at"]

    def __str__(self):
        return f"Booking<{self.parent.user.email} -> {self.nanny.user.email} on {self.booking_date}>"

    @property
    def scheduled_interval(self):
        return shift_interval(self.booking_date, self.start_time, self.end_time)

    def clean(self):
        super().clean()

        if self.parent_id and self.nanny_id and self.parent.user_id == self.nanny.user_id:
            raise ValidationError({"nanny": "Parent and nanny cannot refer to the same user."})

        if self.nanny_id and self.pk is None and (not self.nanny.user.is_active or not self.nanny.user.is_verified):
            raise ValidationError({"nanny": "Only active verified nanny users may receive bookings."})

        if self.pk:
            previous_status = type(self).objects.only("status").get(pk=self.pk).status
            if self.status != previous_status and (previous_status, self.status) not in self.ALLOWED_STATUS_TRANSITIONS:
                raise ValidationError({"status": f"Invalid booking status transition: {previous_status} to {self.status}."})
        elif self.status != self.Status.PENDING:
            raise ValidationError({"status": "New bookings must start in pending status."})

        if self.booking_date and self.pk is None and self.booking_date < timezone.localdate():
            raise ValidationError({"booking_date": "Booking date cannot be in the past."})

        if self.start_time and self.end_time and self.end_time == self.start_time:
            raise ValidationError({"end_time": "End time must differ from start time."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class Review(models.Model):
    class Status(models.TextChoices):
        PUBLISHED = "published", "Published"
        HIDDEN = "hidden", "Hidden"

    booking = models.OneToOneField(Booking, on_delete=models.PROTECT, related_name="review")
    parent = models.ForeignKey("profiles.ParentProfile", on_delete=models.PROTECT, related_name="reviews")
    nanny = models.ForeignKey("profiles.NannyProfile", on_delete=models.PROTECT, related_name="reviews")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(max_length=1000)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PUBLISHED)
    moderated_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, blank=True, null=True, related_name="moderated_reviews"
    )
    moderated_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def clean(self):
        super().clean()
        if self.booking_id:
            if self.booking.status != Booking.Status.COMPLETED:
                raise ValidationError({"booking": "Reviews may only be created for completed bookings."})
            if self.parent_id and self.parent_id != self.booking.parent_id:
                raise ValidationError({"parent": "Review parent must match the booking parent."})
            if self.nanny_id and self.nanny_id != self.booking.nanny_id:
                raise ValidationError({"nanny": "Review nanny must match the booking nanny."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class Payment(models.Model):
    class Status(models.TextChoices):
        SUCCEEDED = "succeeded", "Succeeded"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    class Method(models.TextChoices):
        CARD = "card", "Dummy card"
        ECOCASH = "ecocash", "Dummy EcoCash"
        MOBILE_MONEY = "mobile_money", "Dummy mobile money"

    class PayoutStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        NOT_APPLICABLE = "not_applicable", "Not applicable"

    booking = models.OneToOneField(Booking, on_delete=models.PROTECT, related_name="payment")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="USD")
    method = models.CharField(max_length=20, choices=Method.choices)
    status = models.CharField(max_length=20, choices=Status.choices)
    provider_reference = models.CharField(max_length=40, unique=True)
    payment_label = models.CharField(max_length=40, blank=True)
    last_four = models.CharField(max_length=4, blank=True)
    failure_reason = models.CharField(max_length=200, blank=True)
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal("15.00"))
    commission_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    nanny_net_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    payout_status = models.CharField(max_length=20, choices=PayoutStatus.choices, default=PayoutStatus.PENDING)
    paid_at = models.DateTimeField(blank=True, null=True)
    refunded_at = models.DateTimeField(blank=True, null=True)
    payout_paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def mark_refunded(self):
        self.status = self.Status.REFUNDED
        self.refunded_at = timezone.now()
        self.payout_status = self.PayoutStatus.NOT_APPLICABLE


class BookingMessage(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.PROTECT, related_name="messages")
    sender = models.ForeignKey("accounts.User", on_delete=models.PROTECT, related_name="booking_messages")
    body = models.TextField(max_length=2000)
    read_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]

    def clean(self):
        super().clean()
        if self.booking_id and self.sender_id not in {self.booking.parent.user_id, self.booking.nanny.user_id}:
            raise ValidationError({"sender": "Message sender must be a participant in the booking."})
        if self.booking_id and self.booking.status not in {
            Booking.Status.ACCEPTED,
            Booking.Status.IN_PROGRESS,
            Booking.Status.COMPLETED,
        }:
            raise ValidationError({"booking": "Messaging is available only for confirmed or completed bookings."})
        if not self.body.strip():
            raise ValidationError({"body": "Message cannot be blank."})

    def save(self, *args, **kwargs):
        self.body = self.body.strip()
        self.full_clean()
        return super().save(*args, **kwargs)


def calculate_estimated_hours(start_time, end_time):
    start_seconds = start_time.hour * 3600 + start_time.minute * 60 + start_time.second
    end_seconds = end_time.hour * 3600 + end_time.minute * 60 + end_time.second
    if end_seconds < start_seconds:
        end_seconds += 24 * 3600
    hours = Decimal(end_seconds - start_seconds) / Decimal("3600")
    return hours.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def calculate_estimated_total(hourly_rate, estimated_hours):
    return (Decimal(hourly_rate) * Decimal(estimated_hours)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
