from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AuthenticationAPITests(APITestCase):
    def registration_payload(self, **overrides):
        payload = {
            "email": "new-parent@example.com",
            "password": "StrongPass123!",
            "password_confirmation": "StrongPass123!",
            "first_name": "New",
            "last_name": "Parent",
            "phone_number": "+263771234567",
            "role": "parent",
        }
        payload.update(overrides)
        return payload

    def test_public_registration_rejects_admin_role(self):
        response = self.client.post(
            reverse("accounts:register"),
            self.registration_payload(role="admin"),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("role", response.data)

    def test_login_and_current_user_expose_staff_capability(self):
        register = self.client.post(
            reverse("accounts:register"),
            self.registration_payload(),
            format="json",
        )
        self.assertEqual(register.status_code, status.HTTP_201_CREATED)
        self.assertFalse(register.data["is_staff"])

        login = self.client.post(
            reverse("accounts:login"),
            {"email": "new-parent@example.com", "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertFalse(login.data["user"]["is_staff"])

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        current_user = self.client.get(reverse("accounts:me"))
        self.assertEqual(current_user.status_code, status.HTTP_200_OK)
        self.assertFalse(current_user.data["is_staff"])
