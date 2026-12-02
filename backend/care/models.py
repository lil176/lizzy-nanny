from decimal import Decimal

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from profiles.models import LATITUDE_VALIDATORS, LONGITUDE_VALIDATORS

RATE_VALIDATORS = [MinValueValidator(Decimal("1")), MaxValueValidator(Decimal("1000"))]


class CareRequest(models.Model):
    """A parent's open call for care at a price they propose."""

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        MATCHED = "matched", "Matched"
        CANCELLED = "cancelled", "Cancelled"

    parent = models.ForeignKey("profiles.ParentProfile", on_delete=models.CASCADE, related_name="care_requests")
    booking_date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    area = models.CharField(max_length=120, help_text="Coarse area shown to nannies.")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, validators=LATITUDE_VALIDATORS)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, validators=LONGITUDE_VALIDATORS)
    children_count = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(12)])
    notes = models.TextField(blank=True, max_length=1000)
    offered_rate = models.DecimalField(max_digits=8, decimal_places=2, validators=RATE_VALIDATORS)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    expires_at = models.DateTimeField()
    booking = models.OneToOneField(
        "bookings.Booking", on_delete=models.SET_NULL, blank=True, null=True, related_name="care_request"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def is_open(self):
        return self.status == self.Status.OPEN and self.expires_at > timezone.now()


class Offer(models.Model):
    """A nanny's answer to a request: the parent's rate, or a counter rate."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        DECLINED = "declined", "Declined"
        WITHDRAWN = "withdrawn", "Withdrawn"

    MAX_SUBMISSIONS = 3

    request = models.ForeignKey(CareRequest, on_delete=models.CASCADE, related_name="offers")
    nanny = models.ForeignKey("profiles.NannyProfile", on_delete=models.CASCADE, related_name="care_offers")
    rate = models.DecimalField(max_digits=8, decimal_places=2, validators=RATE_VALIDATORS)
    message = models.CharField(max_length=300, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    submissions = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["rate", "created_at"]
        constraints = [models.UniqueConstraint(fields=["request", "nanny"], name="unique_offer_per_nanny")]


class NannyPresence(models.Model):
    """Where an online nanny last reported being. Only the latest position is kept."""

    nanny = models.OneToOneField("profiles.NannyProfile", on_delete=models.CASCADE, related_name="presence")
    is_online = models.BooleanField(default=False)
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, blank=True, null=True, validators=LATITUDE_VALIDATORS
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, blank=True, null=True, validators=LONGITUDE_VALIDATORS
    )
    updated_at = models.DateTimeField(auto_now=True)
