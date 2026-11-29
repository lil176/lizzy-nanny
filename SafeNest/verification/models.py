import os
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils import timezone


def verification_document_upload_path(instance, filename):
    extension = os.path.splitext(filename)[1].lower()
    return f"verification/{instance.verification_id}/{uuid.uuid4().hex}{extension}"


def validate_verification_image(file_obj):
    max_size = getattr(settings, "VERIFICATION_MAX_UPLOAD_SIZE", 5 * 1024 * 1024)
    allowed_content_types = getattr(settings, "VERIFICATION_ALLOWED_CONTENT_TYPES", ("image/jpeg", "image/png"))

    if file_obj.size > max_size:
        raise ValidationError(f"Verification documents must be no larger than {max_size // (1024 * 1024)} MB.")

    content_type = getattr(file_obj, "content_type", None)
    if content_type in allowed_content_types:
        return

    position = file_obj.tell() if hasattr(file_obj, "tell") else None
    header = file_obj.read(8)
    if position is not None:
        file_obj.seek(position)

    is_png = header.startswith(b"\x89PNG\r\n\x1a\n")
    is_jpeg = header.startswith(b"\xff\xd8\xff")
    if not (is_png or is_jpeg):
        raise ValidationError("Only JPEG and PNG verification images are accepted.")


class NannyVerification(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    nanny = models.OneToOneField(
        "profiles.NannyProfile",
        on_delete=models.CASCADE,
        related_name="verification",
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    submitted_at = models.DateTimeField(blank=True, null=True)
    reviewed_at = models.DateTimeField(blank=True, null=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="verification_reviews",
    )
    rejection_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["status", "-submitted_at", "-created_at"]

    ALLOWED_STATUS_TRANSITIONS = {
        (Status.DRAFT, Status.PENDING),
        (Status.REJECTED, Status.PENDING),
        (Status.PENDING, Status.APPROVED),
        (Status.PENDING, Status.REJECTED),
    }

    def __str__(self):
        return f"NannyVerification<{self.nanny.user.email}: {self.status}>"

    def clean(self):
        super().clean()
        if self.pk:
            previous_status = type(self).objects.only("status").get(pk=self.pk).status
            if self.status != previous_status and (previous_status, self.status) not in self.ALLOWED_STATUS_TRANSITIONS:
                raise ValidationError({"status": f"Invalid verification status transition: {previous_status} to {self.status}."})
        elif self.status != self.Status.DRAFT:
            raise ValidationError({"status": "New verification records must start in draft status."})

        if self.nanny_id and self.nanny.user.role != self.nanny.user.Role.NANNY:
            raise ValidationError({"nanny": "Verification records can only belong to nanny profiles."})

        if self.reviewed_by_id and not self.reviewed_by.is_staff:
            raise ValidationError({"reviewed_by": "Only staff users may review verification submissions."})

        if self.status == self.Status.REJECTED and not self.rejection_notes.strip():
            raise ValidationError({"rejection_notes": "Rejection notes are required when rejecting a submission."})

        if self.status == self.Status.APPROVED and self.rejection_notes:
            raise ValidationError({"rejection_notes": "Rejection notes must be cleared when approving a submission."})

        if self.status in {self.Status.APPROVED, self.Status.REJECTED} and self.reviewed_at is None:
            self.reviewed_at = timezone.now()

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class VerificationDocument(models.Model):
    class DocumentType(models.TextChoices):
        NATIONAL_ID_FRONT = "national_id_front", "National ID front"
        NATIONAL_ID_BACK = "national_id_back", "National ID back"
        SELFIE = "selfie", "Selfie"

    verification = models.ForeignKey(
        NannyVerification,
        on_delete=models.CASCADE,
        related_name="documents",
    )
    document_type = models.CharField(max_length=30, choices=DocumentType.choices)
    file = models.ImageField(
        upload_to=verification_document_upload_path,
        validators=[
            FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png"]),
            validate_verification_image,
        ],
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["document_type"]
        constraints = [
            models.UniqueConstraint(fields=["verification", "document_type"], name="unique_verification_document_type"),
        ]

    def __str__(self):
        return f"{self.verification.nanny.user.email} - {self.document_type}"

    def clean(self):
        super().clean()
        if self.verification_id and self.verification.nanny.user.role != self.verification.nanny.user.Role.NANNY:
            raise ValidationError({"verification": "Documents can only be attached to nanny verification records."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)
