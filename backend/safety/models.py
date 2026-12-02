import secrets

from django.conf import settings
from django.db import models

from profiles.models import LATITUDE_VALIDATORS, LONGITUDE_VALIDATORS


def new_pin():
    return f"{secrets.randbelow(10_000):04d}"


class BookingCheck(models.Model):
    """Arrival PIN and check-out confirmation for one booking."""

    booking = models.OneToOneField("bookings.Booking", on_delete=models.CASCADE, related_name="check_record")
    pin = models.CharField(max_length=4, default=new_pin)
    failed_attempts = models.PositiveSmallIntegerField(default=0)
    locked_until = models.DateTimeField(blank=True, null=True)
    checkout_confirmed_at = models.DateTimeField(blank=True, null=True)


class SOSAlert(models.Model):
    booking = models.ForeignKey("bookings.Booking", on_delete=models.PROTECT, related_name="sos_alerts")
    raised_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="sos_alerts")
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, blank=True, null=True, validators=LATITUDE_VALIDATORS
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, blank=True, null=True, validators=LONGITUDE_VALIDATORS
    )
    note = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name="+"
    )
    resolution_notes = models.CharField(max_length=1000, blank=True)

    class Meta:
        ordering = ["-created_at"]


class Report(models.Model):
    class Category(models.TextChoices):
        SAFETY = "safety", "Safety concern"
        CONDUCT = "conduct", "Behaviour"
        NO_SHOW = "no_show", "Did not show up"
        PAYMENT = "payment", "Payment"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        RESOLVED = "resolved", "Resolved"
        DISMISSED = "dismissed", "Dismissed"

    booking = models.ForeignKey("bookings.Booking", on_delete=models.PROTECT, related_name="reports")
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reports_made")
    reported = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reports_received")
    category = models.CharField(max_length=20, choices=Category.choices)
    details = models.TextField(max_length=2000)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    admin_notes = models.CharField(max_length=1000, blank=True)
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class Block(models.Model):
    blocker = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="blocks_made")
    blocked = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="blocks_received")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["blocker", "blocked"], name="unique_block_pair")]
