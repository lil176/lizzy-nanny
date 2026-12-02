from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


LATITUDE_VALIDATORS = [MinValueValidator(Decimal("-90")), MaxValueValidator(Decimal("90"))]
LONGITUDE_VALIDATORS = [MinValueValidator(Decimal("-180")), MaxValueValidator(Decimal("180"))]
PHOTO_VALIDATORS = [FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"])]


def validate_profile_image(file_obj):
    max_size = getattr(settings, "PROFILE_PHOTO_MAX_UPLOAD_SIZE", 5 * 1024 * 1024)
    if file_obj.size > max_size:
        raise ValidationError(f"Profile photos must be no larger than {max_size // (1024 * 1024)} MB.")

    position = file_obj.tell() if hasattr(file_obj, "tell") else None
    header = file_obj.read(12)
    if position is not None:
        file_obj.seek(position)

    is_png = header.startswith(b"\x89PNG\r\n\x1a\n")
    is_jpeg = header.startswith(b"\xff\xd8\xff")
    is_webp = header.startswith(b"RIFF") and header[8:12] == b"WEBP"
    if not (is_png or is_jpeg or is_webp):
        raise ValidationError("Only valid JPEG, PNG, and WebP profile images are accepted.")


PHOTO_VALIDATORS.append(validate_profile_image)


class ParentProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="parent_profile",
    )
    profile_photo = models.FileField(
        upload_to="profiles/parents/",
        blank=True,
        null=True,
        validators=PHOTO_VALIDATORS,
    )
    address = models.CharField(max_length=255, blank=True)
    emergency_contact_name = models.CharField(max_length=150, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
        validators=LATITUDE_VALIDATORS,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
        validators=LONGITUDE_VALIDATORS,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["user__email"]

    def __str__(self):
        return f"ParentProfile<{self.user.email}>"

    def clean(self):
        super().clean()
        if self.user_id and self.user.role != self.user.Role.PARENT:
            raise ValidationError({"user": "Parent profiles can only be assigned to users with the parent role."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class Skill(models.Model):
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Language(models.Model):
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class NannyProfile(models.Model):
    class AvailabilityStatus(models.TextChoices):
        AVAILABLE = "available", "Available"
        LIMITED = "limited", "Limited"
        UNAVAILABLE = "unavailable", "Unavailable"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="nanny_profile",
    )
    profile_photo = models.FileField(
        upload_to="profiles/nannies/",
        blank=True,
        null=True,
        validators=PHOTO_VALIDATORS,
    )
    bio = models.TextField(blank=True)
    date_of_birth = models.DateField(blank=True, null=True)
    service_area = models.CharField(
        max_length=120,
        blank=True,
        help_text="Coarse public area only, for example Avondale, Harare.",
    )
    experience_years = models.PositiveIntegerField(default=0)
    hourly_rate = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
        validators=LATITUDE_VALIDATORS,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
        validators=LONGITUDE_VALIDATORS,
    )
    availability_status = models.CharField(
        max_length=20,
        choices=AvailabilityStatus.choices,
        default=AvailabilityStatus.UNAVAILABLE,
    )
    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0")), MaxValueValidator(Decimal("5"))],
    )
    total_reviews = models.PositiveIntegerField(default=0)
    skills = models.ManyToManyField(Skill, related_name="nanny_profiles", blank=True)
    languages = models.ManyToManyField(Language, related_name="nanny_profiles", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["user__email"]

    def __str__(self):
        return f"NannyProfile<{self.user.email}>"

    def clean(self):
        super().clean()
        if self.user_id and self.user.role != self.user.Role.NANNY:
            raise ValidationError({"user": "Nanny profiles can only be assigned to users with the nanny role."})
        if self.date_of_birth and self.date_of_birth > timezone.localdate():
            raise ValidationError({"date_of_birth": "Date of birth cannot be in the future."})

    @property
    def age_range(self):
        if not self.date_of_birth:
            return None
        today = timezone.localdate()
        age = today.year - self.date_of_birth.year - (
            (today.month, today.day) < (self.date_of_birth.month, self.date_of_birth.day)
        )
        lower = (age // 5) * 5
        return f"{lower}-{lower + 4}"

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class NannyAvailability(models.Model):
    class DayOfWeek(models.TextChoices):
        MONDAY = "monday", "Monday"
        TUESDAY = "tuesday", "Tuesday"
        WEDNESDAY = "wednesday", "Wednesday"
        THURSDAY = "thursday", "Thursday"
        FRIDAY = "friday", "Friday"
        SATURDAY = "saturday", "Saturday"
        SUNDAY = "sunday", "Sunday"

    nanny = models.ForeignKey(
        NannyProfile,
        on_delete=models.CASCADE,
        related_name="availability_entries",
    )
    day_of_week = models.CharField(max_length=10, choices=DayOfWeek.choices)
    start_time = models.TimeField(blank=True, null=True)
    end_time = models.TimeField(blank=True, null=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day_of_week"]
        constraints = [
            models.UniqueConstraint(fields=["nanny", "day_of_week"], name="unique_nanny_availability_per_day"),
        ]

    def __str__(self):
        return f"{self.nanny.user.email} - {self.get_day_of_week_display()}"

    def clean(self):
        super().clean()
        if self.nanny_id and self.nanny.user.role != self.nanny.user.Role.NANNY:
            raise ValidationError({"nanny": "Availability can only be assigned to nanny profiles."})

        if self.is_available:
            if self.start_time is None or self.end_time is None:
                raise ValidationError(
                    {"start_time": "Start time is required when available.", "end_time": "End time is required when available."}
                )
            # An end time earlier than the start time means the window runs into the next day.
            if self.end_time == self.start_time:
                raise ValidationError({"end_time": "End time must differ from start time."})
        elif self.start_time is not None or self.end_time is not None:
            raise ValidationError("Start and end times must be null when availability is disabled.")

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class NannyQualification(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        VERIFIED = "verified", "Verified"
        REJECTED = "rejected", "Rejected"

    nanny = models.ForeignKey(NannyProfile, on_delete=models.CASCADE, related_name="qualifications")
    title = models.CharField(max_length=150)
    issuer = models.CharField(max_length=150)
    issued_on = models.DateField()
    expires_on = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    rejection_notes = models.TextField(blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name="qualification_reviews"
    )
    reviewed_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-issued_on", "title"]

    def clean(self):
        super().clean()
        if self.expires_on and self.expires_on < self.issued_on:
            raise ValidationError({"expires_on": "Expiry date cannot be earlier than the issue date."})
        if self.status == self.Status.REJECTED and not self.rejection_notes.strip():
            raise ValidationError({"rejection_notes": "Rejection notes are required."})
        if self.status == self.Status.VERIFIED and self.rejection_notes:
            raise ValidationError({"rejection_notes": "Verified qualifications cannot retain rejection notes."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class ParentFavourite(models.Model):
    parent = models.ForeignKey(ParentProfile, on_delete=models.CASCADE, related_name="favourites")
    nanny = models.ForeignKey(NannyProfile, on_delete=models.CASCADE, related_name="favourited_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["parent", "nanny"], name="unique_parent_nanny_favourite")]


def create_role_profile_for_user(user):
    if user.role == user.Role.PARENT:
        ParentProfile.objects.get_or_create(user=user)
    elif user.role == user.Role.NANNY:
        NannyProfile.objects.get_or_create(user=user, defaults={"hourly_rate": Decimal("0.00")})
