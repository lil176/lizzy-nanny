from datetime import date, time
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Language, NannyAvailability, NannyProfile, NannyQualification, ParentFavourite, ParentProfile, Skill, create_role_profile_for_user

User = get_user_model()


class ProfileAPITests(APITestCase):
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
            is_verified=True,
        )
        self.other_nanny_user = User.objects.create_user(
            email="other-nanny@example.com",
            password="StrongPass123!",
            first_name="Other",
            last_name="Nanny",
            role=User.Role.NANNY,
            is_verified=True,
        )
        self.admin_user = User.objects.create_user(
            email="admin@example.com",
            password="StrongPass123!",
            first_name="Admin",
            last_name="User",
            role=User.Role.ADMIN,
            is_staff=True,
        )
        create_role_profile_for_user(self.parent_user)
        create_role_profile_for_user(self.nanny_user)
        create_role_profile_for_user(self.other_nanny_user)
        self.skill = Skill.objects.create(name="First Aid")
        self.language = Language.objects.create(name="English")
        self.nanny_user.nanny_profile.skills.add(self.skill)
        self.nanny_user.nanny_profile.languages.add(self.language)

    def test_parent_profile_creation(self):
        response = self.client.post(
            reverse("accounts:register"),
            {
                "email": "new-parent@example.com",
                "password": "StrongPass123!",
                "password_confirmation": "StrongPass123!",
                "first_name": "New",
                "last_name": "Parent",
                "phone_number": "+15550001111",
                "role": User.Role.PARENT,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="new-parent@example.com")
        self.assertTrue(ParentProfile.objects.filter(user=user).exists())

    def test_nanny_profile_creation(self):
        response = self.client.post(
            reverse("accounts:register"),
            {
                "email": "new-nanny@example.com",
                "password": "StrongPass123!",
                "password_confirmation": "StrongPass123!",
                "first_name": "New",
                "last_name": "Nanny",
                "phone_number": "+15550002222",
                "role": User.Role.NANNY,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="new-nanny@example.com")
        self.assertTrue(NannyProfile.objects.filter(user=user).exists())

    def test_admin_user_does_not_receive_role_profile(self):
        create_role_profile_for_user(self.admin_user)
        self.assertFalse(ParentProfile.objects.filter(user=self.admin_user).exists())
        self.assertFalse(NannyProfile.objects.filter(user=self.admin_user).exists())

    def test_parent_can_retrieve_and_update_own_profile(self):
        self.client.force_authenticate(self.parent_user)
        response = self.client.get(reverse("profiles:me"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        patch_response = self.client.patch(
            reverse("profiles:me"),
            {"address": "12 Parent Street", "emergency_contact_name": "Alice"},
            format="json",
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.parent_user.parent_profile.refresh_from_db()
        self.assertEqual(self.parent_user.parent_profile.address, "12 Parent Street")

    def test_nanny_can_retrieve_and_update_own_profile(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.get(reverse("profiles:me"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        patch_response = self.client.patch(
            reverse("profiles:me"),
            {
                "bio": "Experienced caregiver",
                "hourly_rate": "25.50",
                "availability_status": NannyProfile.AvailabilityStatus.AVAILABLE,
                "skill_ids": [self.skill.id],
                "language_ids": [self.language.id],
                "average_rating": "4.80",
            },
            format="json",
        )
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.nanny_user.nanny_profile.refresh_from_db()
        self.assertEqual(self.nanny_user.nanny_profile.bio, "Experienced caregiver")
        self.assertEqual(str(self.nanny_user.nanny_profile.hourly_rate), "25.50")
        self.assertEqual(str(self.nanny_user.nanny_profile.average_rating), "0.00")

    def test_profile_photo_rejects_invalid_image_content(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.patch(
            reverse("profiles:me"),
            {"profile_photo": SimpleUploadedFile("portrait.jpg", b"not-an-image", content_type="image/jpeg")},
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("profile_photo", response.data)

    def test_parent_cannot_use_availability_endpoints(self):
        self.client.force_authenticate(self.parent_user)
        response = self.client.get(reverse("profiles:my-availability"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_nanny_can_manage_only_their_own_availability(self):
        own_entry = NannyAvailability.objects.create(
            nanny=self.nanny_user.nanny_profile,
            day_of_week=NannyAvailability.DayOfWeek.MONDAY,
            start_time=time(9, 0),
            end_time=time(17, 0),
            is_available=True,
        )
        other_entry = NannyAvailability.objects.create(
            nanny=self.other_nanny_user.nanny_profile,
            day_of_week=NannyAvailability.DayOfWeek.TUESDAY,
            start_time=time(9, 0),
            end_time=time(17, 0),
            is_available=True,
        )

        self.client.force_authenticate(self.nanny_user)
        create_response = self.client.post(
            reverse("profiles:my-availability"),
            {
                "day_of_week": NannyAvailability.DayOfWeek.WEDNESDAY,
                "start_time": "08:00:00",
                "end_time": "12:00:00",
                "is_available": True,
            },
            format="json",
        )
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)

        own_patch = self.client.patch(
            reverse("profiles:my-availability-detail", kwargs={"pk": own_entry.id}),
            {"end_time": "18:00:00"},
            format="json",
        )
        self.assertEqual(own_patch.status_code, status.HTTP_200_OK)

        other_patch = self.client.patch(
            reverse("profiles:my-availability-detail", kwargs={"pk": other_entry.id}),
            {"end_time": "18:00:00"},
            format="json",
        )
        self.assertEqual(other_patch.status_code, status.HTTP_404_NOT_FOUND)

    def test_duplicate_availability_for_same_day_is_rejected(self):
        NannyAvailability.objects.create(
            nanny=self.nanny_user.nanny_profile,
            day_of_week=NannyAvailability.DayOfWeek.MONDAY,
            start_time=time(9, 0),
            end_time=time(17, 0),
            is_available=True,
        )
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(
            reverse("profiles:my-availability"),
            {
                "day_of_week": NannyAvailability.DayOfWeek.MONDAY,
                "start_time": "10:00:00",
                "end_time": "14:00:00",
                "is_available": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_invalid_start_end_times_are_rejected(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(
            reverse("profiles:my-availability"),
            {
                "day_of_week": NannyAvailability.DayOfWeek.THURSDAY,
                "start_time": "09:00:00",
                "end_time": "09:00:00",
                "is_available": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unverified_nannies_do_not_appear_publicly(self):
        unverified_nanny = User.objects.create_user(
            email="hidden@example.com",
            password="StrongPass123!",
            first_name="Hidden",
            last_name="Nanny",
            role=User.Role.NANNY,
            is_verified=False,
        )
        create_role_profile_for_user(unverified_nanny)
        response = self.client.get(reverse("profiles:nanny-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        returned_ids = [item["id"] for item in response.data]
        self.assertNotIn(unverified_nanny.nanny_profile.id, returned_ids)

    def test_verified_nannies_appear_publicly(self):
        response = self.client.get(reverse("profiles:nanny-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        returned_ids = [item["id"] for item in response.data]
        self.assertIn(self.nanny_user.nanny_profile.id, returned_ids)

    def test_public_catalogs_return_skill_and_language_ids(self):
        skills = self.client.get(reverse("profiles:skill-list"))
        languages = self.client.get(reverse("profiles:language-list"))
        self.assertEqual(skills.status_code, status.HTTP_200_OK)
        self.assertEqual(languages.status_code, status.HTTP_200_OK)
        self.assertEqual(skills.data[0]["id"], self.skill.id)
        self.assertEqual(languages.data[0]["id"], self.language.id)

    def test_public_nanny_detail_includes_weekly_availability_without_coordinates(self):
        NannyAvailability.objects.create(
            nanny=self.nanny_user.nanny_profile,
            day_of_week=NannyAvailability.DayOfWeek.FRIDAY,
            start_time=time(8, 0),
            end_time=time(16, 0),
            is_available=True,
        )
        response = self.client.get(reverse("profiles:nanny-detail", kwargs={"pk": self.nanny_user.nanny_profile.id}))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["availability"][0]["day_of_week"], "friday")
        self.assertNotIn("latitude", response.data)
        self.assertNotIn("longitude", response.data)

    def test_public_nanny_exposes_coarse_area_and_age_range_but_not_birth_date(self):
        profile = self.nanny_user.nanny_profile
        profile.service_area = "Avondale, Harare"
        profile.date_of_birth = date(1995, 6, 15)
        profile.save()

        response = self.client.get(reverse("profiles:nanny-detail", kwargs={"pk": profile.id}))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["service_area"], "Avondale, Harare")
        self.assertEqual(response.data["age_range"], "30-34")
        self.assertNotIn("date_of_birth", response.data)

    def test_nanny_cannot_save_a_future_birth_date(self):
        self.client.force_authenticate(self.nanny_user)
        future_date = date(timezone.localdate().year + 1, 1, 1)

        response = self.client.patch(
            reverse("profiles:me"),
            {"date_of_birth": future_date.isoformat()},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("date_of_birth", response.data)

    def test_only_verified_qualifications_are_public(self):
        NannyQualification.objects.create(
            nanny=self.nanny_user.nanny_profile,
            title="First Aid",
            issuer="Training Centre",
            issued_on=date(2025, 1, 1),
            status=NannyQualification.Status.VERIFIED,
        )
        NannyQualification.objects.create(
            nanny=self.nanny_user.nanny_profile,
            title="Pending Claim",
            issuer="Other Centre",
            issued_on=date(2025, 2, 1),
        )

        response = self.client.get(reverse("profiles:nanny-detail", kwargs={"pk": self.nanny_user.nanny_profile.id}))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["title"] for item in response.data["qualifications"]], ["First Aid"])

    def test_nanny_can_create_qualification_and_staff_can_verify_it(self):
        self.client.force_authenticate(self.nanny_user)
        created = self.client.post(
            reverse("profiles:my-qualifications"),
            {"title": "Child Care", "issuer": "Training Centre", "issued_on": "2025-01-01"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertEqual(created.data["status"], NannyQualification.Status.PENDING)

        self.client.force_authenticate(self.admin_user)
        reviewed = self.client.post(
            reverse("profiles:admin-qualification-action", kwargs={"pk": created.data["id"], "action": "verify"}),
            {},
            format="json",
        )
        self.assertEqual(reviewed.status_code, status.HTTP_200_OK)
        self.assertEqual(reviewed.data["status"], NannyQualification.Status.VERIFIED)

    def test_parent_favourites_are_private_unique_and_owner_scoped(self):
        self.client.force_authenticate(self.parent_user)
        created = self.client.post(
            reverse("profiles:my-favourites"),
            {"nanny_id": self.nanny_user.nanny_profile.id},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        duplicate = self.client.post(
            reverse("profiles:my-favourites"),
            {"nanny_id": self.nanny_user.nanny_profile.id},
            format="json",
        )
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(ParentFavourite.objects.filter(parent=self.parent_user.parent_profile).count(), 1)

        other_parent = User.objects.create_user(
            email="other-parent@example.com",
            password="StrongPass123!",
            role=User.Role.PARENT,
        )
        self.client.force_authenticate(other_parent)
        self.assertEqual(self.client.get(reverse("profiles:my-favourites")).data, [])

    def test_users_cannot_update_another_users_profile(self):
        self.client.force_authenticate(self.nanny_user)
        response = self.client.patch(reverse("profiles:nanny-detail", kwargs={"pk": self.other_nanny_user.nanny_profile.id}), {"bio": "Nope"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_admin_user_receives_clear_profile_message(self):
        self.client.force_authenticate(self.admin_user)
        response = self.client.get(reverse("profiles:me"))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data["detail"], "No role-specific profile exists for admin users.")


class BioDraftTests(APITestCase):
    def setUp(self):
        self.nanny = User.objects.create_user(
            email="secretnanny@example.com", password="StrongPass123!",
            first_name="Secretfirst", last_name="Secretlast", role=User.Role.NANNY,
        )
        self.parent = User.objects.create_user(
            email="p@example.com", password="StrongPass123!", role=User.Role.PARENT,
        )
        create_role_profile_for_user(self.nanny)
        profile = self.nanny.nanny_profile
        profile.experience_years = 4
        profile.service_area = "Avondale, Harare"
        profile.date_of_birth = date(1990, 5, 17)
        profile.save()
        self.url = reverse("profiles:bio-draft")

    def test_nanny_gets_draft_without_sensitive_data(self):
        captured = {}

        def fake_post(payload):
            captured.update(payload)
            return {"content": [{"type": "text", "text": "Hello, I am a caring nanny."}]}

        self.client.force_authenticate(self.nanny)
        with self.settings(ANTHROPIC_API_KEY="test-key"), patch("profiles.ai._post_message", side_effect=fake_post):
            response = self.client.post(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["draft"], "Hello, I am a caring nanny.")
        sent = str(captured["messages"]) + captured["system"]
        for secret in ("Secretfirst", "Secretlast", "secretnanny@example.com", "1990"):
            self.assertNotIn(secret, sent)
        self.assertIn("Avondale", sent)

    def test_parent_forbidden_and_anonymous_rejected(self):
        self.assertEqual(self.client.post(self.url).status_code, 401)
        self.client.force_authenticate(self.parent)
        self.assertEqual(self.client.post(self.url).status_code, 403)

    def test_missing_key_returns_503(self):
        self.client.force_authenticate(self.nanny)
        with self.settings(ANTHROPIC_API_KEY=""):
            response = self.client.post(self.url)
        self.assertEqual(response.status_code, 503)
