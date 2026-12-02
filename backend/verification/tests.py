import shutil
import tempfile
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import create_role_profile_for_user
from verification.models import NannyVerification, VerificationDocument
from verification.services import get_or_create_nanny_verification, submit_verification


User = get_user_model()
TEST_MEDIA_ROOT = tempfile.mkdtemp()


def png_upload(name="document.png", size_padding=0):
    image = Image.new("RGB", (1, 1), color="white")
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    content = buffer.getvalue() + (b"0" * size_padding)
    return SimpleUploadedFile(name, content, content_type="image/png")


def text_upload():
    return SimpleUploadedFile("document.txt", b"not an image", content_type="text/plain")


@override_settings(MEDIA_ROOT=TEST_MEDIA_ROOT)
class VerificationAPITests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TEST_MEDIA_ROOT, ignore_errors=True)

    def setUp(self):
        self.parent_user = User.objects.create_user(
            email="parent@example.com",
            password="StrongPass123!",
            first_name="Parent",
            last_name="User",
            role=User.Role.PARENT,
        )
        self.nanny_user = User.objects.create_user(
            email="nanny@example.com",
            password="StrongPass123!",
            first_name="Nanny",
            last_name="User",
            role=User.Role.NANNY,
        )
        self.other_nanny_user = User.objects.create_user(
            email="other@example.com",
            password="StrongPass123!",
            first_name="Other",
            last_name="Nanny",
            role=User.Role.NANNY,
        )
        self.staff_user = User.objects.create_user(
            email="staff@example.com",
            password="StrongPass123!",
            first_name="Staff",
            last_name="Reviewer",
            role=User.Role.ADMIN,
            is_staff=True,
        )
        self.non_staff_admin_role_user = User.objects.create_user(
            email="admin-role@example.com",
            password="StrongPass123!",
            first_name="Role",
            last_name="Admin",
            role=User.Role.ADMIN,
            is_staff=False,
        )
        create_role_profile_for_user(self.parent_user)
        create_role_profile_for_user(self.nanny_user)
        create_role_profile_for_user(self.other_nanny_user)

    def upload_document(self, document_type, user=None):
        self.client.force_authenticate(user or self.nanny_user)
        return self.client.post(
            reverse("verification:my-document-create"),
            {"document_type": document_type, "file": png_upload(f"{document_type}.png")},
            format="multipart",
        )

    def upload_required_documents(self, user=None):
        target_user = user or self.nanny_user
        for document_type in (
            VerificationDocument.DocumentType.NATIONAL_ID_FRONT,
            VerificationDocument.DocumentType.NATIONAL_ID_BACK,
            VerificationDocument.DocumentType.SELFIE,
        ):
            response = self.upload_document(document_type, user=target_user)
            self.assertIn(response.status_code, {status.HTTP_200_OK, status.HTTP_201_CREATED})

    def submit_pending_verification(self, user=None):
        target_user = user or self.nanny_user
        self.upload_required_documents(target_user)
        self.client.force_authenticate(target_user)
        response = self.client.post(reverse("verification:my-submit"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return NannyVerification.objects.get(nanny=target_user.nanny_profile)

    def test_parent_cannot_create_verification(self):
        self.client.force_authenticate(self.parent_user)
        response = self.client.post(reverse("verification:me"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_nanny_can_create_only_one_verification_record(self):
        self.client.force_authenticate(self.nanny_user)
        first = self.client.post(reverse("verification:me"))
        second = self.client.post(reverse("verification:me"))
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        self.assertEqual(NannyVerification.objects.filter(nanny=self.nanny_user.nanny_profile).count(), 1)
        self.assertEqual(first.data["id"], second.data["id"])

    def test_nanny_can_upload_all_three_document_types(self):
        self.upload_required_documents()
        verification = NannyVerification.objects.get(nanny=self.nanny_user.nanny_profile)
        self.assertEqual(verification.documents.count(), 3)

    def test_duplicate_document_type_replaces_existing_document(self):
        first = self.upload_document(VerificationDocument.DocumentType.SELFIE)
        second = self.upload_document(VerificationDocument.DocumentType.SELFIE)
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_200_OK)
        verification = NannyVerification.objects.get(nanny=self.nanny_user.nanny_profile)
        self.assertEqual(verification.documents.filter(document_type=VerificationDocument.DocumentType.SELFIE).count(), 1)

    def test_unsupported_file_type_is_rejected(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(
            reverse("verification:my-document-create"),
            {"document_type": VerificationDocument.DocumentType.SELFIE, "file": text_upload()},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @override_settings(VERIFICATION_MAX_UPLOAD_SIZE=10)
    def test_oversized_file_is_rejected(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(
            reverse("verification:my-document-create"),
            {"document_type": VerificationDocument.DocumentType.SELFIE, "file": png_upload(size_padding=100)},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_nanny_cannot_access_another_nannys_documents(self):
        self.upload_document(VerificationDocument.DocumentType.SELFIE, user=self.other_nanny_user)
        document = VerificationDocument.objects.get(verification__nanny=self.other_nanny_user.nanny_profile)
        self.client.force_authenticate(self.nanny_user)
        response = self.client.get(reverse("verification:document-file", kwargs={"pk": document.id}))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_anonymous_users_cannot_access_documents(self):
        self.upload_document(VerificationDocument.DocumentType.SELFIE)
        document = VerificationDocument.objects.get(verification__nanny=self.nanny_user.nanny_profile)
        self.client.force_authenticate(user=None)
        response = self.client.get(reverse("verification:document-file", kwargs={"pk": document.id}))
        self.assertIn(response.status_code, {status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN})

    def test_staff_can_access_protected_documents(self):
        self.upload_document(VerificationDocument.DocumentType.SELFIE)
        document = VerificationDocument.objects.get(verification__nanny=self.nanny_user.nanny_profile)
        self.client.force_authenticate(self.staff_user)
        response = self.client.get(reverse("verification:document-file", kwargs={"pk": document.id}))
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_submission_fails_when_required_documents_are_missing(self):
        self.upload_document(VerificationDocument.DocumentType.SELFIE)
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("verification:my-submit"))
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_draft_submission_moves_to_pending_when_complete(self):
        verification = self.submit_pending_verification()
        self.assertEqual(verification.status, NannyVerification.Status.PENDING)
        self.nanny_user.refresh_from_db()
        self.assertFalse(self.nanny_user.is_verified)

    def test_rejected_submission_may_be_resubmitted(self):
        verification = self.submit_pending_verification()
        verification.status = NannyVerification.Status.REJECTED
        verification.reviewed_by = self.staff_user
        verification.rejection_notes = "Image is unclear."
        verification.save()
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("verification:my-submit"))
        verification.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(verification.status, NannyVerification.Status.PENDING)
        self.assertEqual(verification.rejection_notes, "")

    def test_nanny_cannot_approve_their_own_submission(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_non_staff_user_cannot_review_submissions(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.non_staff_admin_role_user)
        response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_approval_sets_status_approved(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.staff_user)
        response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        verification.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(verification.status, NannyVerification.Status.APPROVED)
        self.assertEqual(verification.reviewed_by, self.staff_user)

    def test_admin_approval_sets_user_is_verified_true(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.staff_user)
        response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        self.nanny_user.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(self.nanny_user.is_verified)

    def test_rejection_requires_notes(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.staff_user)
        response = self.client.post(reverse("verification:admin-submission-reject", kwargs={"pk": verification.id}), {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_rejection_sets_user_is_verified_false(self):
        verification = self.submit_pending_verification()
        self.nanny_user.is_verified = True
        self.nanny_user.save(update_fields=["is_verified", "updated_at"])
        self.client.force_authenticate(self.staff_user)
        response = self.client.post(
            reverse("verification:admin-submission-reject", kwargs={"pk": verification.id}),
            {"rejection_notes": "Selfie does not match ID."},
            format="json",
        )
        verification.refresh_from_db()
        self.nanny_user.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(verification.status, NannyVerification.Status.REJECTED)
        self.assertFalse(self.nanny_user.is_verified)

    def test_invalid_workflow_transitions_are_rejected(self):
        verification = get_or_create_nanny_verification(self.nanny_user.nanny_profile)
        with self.assertRaises(Exception):
            submit_verification(verification)
        self.client.force_authenticate(self.staff_user)
        approve_response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        reject_response = self.client.post(
            reverse("verification:admin-submission-reject", kwargs={"pk": verification.id}),
            {"rejection_notes": "No pending submission."},
            format="json",
        )
        self.assertEqual(approve_response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(reject_response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unverified_nanny_remains_hidden_from_public_nanny_listing(self):
        response = self.client.get(reverse("profiles:nanny-list"))
        returned_ids = [item["id"] for item in response.data]
        self.assertNotIn(self.nanny_user.nanny_profile.id, returned_ids)

    def test_approved_nanny_appears_in_public_nanny_listing(self):
        verification = self.submit_pending_verification()
        self.client.force_authenticate(self.staff_user)
        approve_response = self.client.post(reverse("verification:admin-submission-approve", kwargs={"pk": verification.id}))
        self.assertEqual(approve_response.status_code, status.HTTP_200_OK)
        response = self.client.get(reverse("profiles:nanny-list"))
        returned_ids = [item["id"] for item in response.data]
        self.assertIn(self.nanny_user.nanny_profile.id, returned_ids)
