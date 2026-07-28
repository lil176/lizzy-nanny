from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import NannyVerification, VerificationDocument


REQUIRED_DOCUMENT_TYPES = {
    VerificationDocument.DocumentType.NATIONAL_ID_FRONT,
    VerificationDocument.DocumentType.NATIONAL_ID_BACK,
    VerificationDocument.DocumentType.SELFIE,
}


def get_or_create_nanny_verification(nanny_profile):
    verification, _ = NannyVerification.objects.get_or_create(nanny=nanny_profile)
    return verification


def assert_can_edit_verification(verification):
    if verification.status not in {NannyVerification.Status.DRAFT, NannyVerification.Status.REJECTED}:
        raise serializers.ValidationError("Verification can only be edited while draft or rejected.")


@transaction.atomic
def submit_verification(verification):
    if verification.status not in {NannyVerification.Status.DRAFT, NannyVerification.Status.REJECTED}:
        raise serializers.ValidationError("Only draft or rejected verification records can be submitted.")

    uploaded_types = set(verification.documents.values_list("document_type", flat=True))
    missing_types = sorted(REQUIRED_DOCUMENT_TYPES - uploaded_types)
    if missing_types:
        raise serializers.ValidationError({"documents": f"Missing required document types: {', '.join(missing_types)}."})

    verification.status = NannyVerification.Status.PENDING
    verification.submitted_at = timezone.now()
    verification.reviewed_at = None
    verification.reviewed_by = None
    verification.rejection_notes = ""
    verification.save()

    user = verification.nanny.user
    user.is_verified = False
    user.save(update_fields=["is_verified", "updated_at"])
    return verification


@transaction.atomic
def approve_verification(verification, reviewer):
    if verification.status != NannyVerification.Status.PENDING:
        raise serializers.ValidationError("Only pending verification records can be approved.")
    if not reviewer.is_staff:
        raise serializers.ValidationError("Only staff users may approve verification submissions.")

    verification.status = NannyVerification.Status.APPROVED
    verification.reviewed_by = reviewer
    verification.reviewed_at = timezone.now()
    verification.rejection_notes = ""
    verification.save()

    user = verification.nanny.user
    user.is_verified = True
    user.save(update_fields=["is_verified", "updated_at"])
    return verification


@transaction.atomic
def reject_verification(verification, reviewer, rejection_notes):
    if verification.status != NannyVerification.Status.PENDING:
        raise serializers.ValidationError("Only pending verification records can be rejected.")
    if not reviewer.is_staff:
        raise serializers.ValidationError("Only staff users may reject verification submissions.")
    if not rejection_notes or not rejection_notes.strip():
        raise serializers.ValidationError({"rejection_notes": "Rejection notes are required."})

    verification.status = NannyVerification.Status.REJECTED
    verification.reviewed_by = reviewer
    verification.reviewed_at = timezone.now()
    verification.rejection_notes = rejection_notes.strip()
    verification.save()

    user = verification.nanny.user
    user.is_verified = False
    user.save(update_fields=["is_verified", "updated_at"])
    return verification

