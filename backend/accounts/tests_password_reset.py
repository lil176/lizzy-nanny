import re
from urllib.parse import parse_qs, urlparse

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.urls import reverse
from rest_framework.test import APITestCase

User = get_user_model()


class PasswordResetTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            email="parent@example.com", password="OldPass123!x", role=User.Role.PARENT
        )

    def request_link(self, email):
        return self.client.post(reverse("accounts:password-reset"), {"email": email}, format="json")

    def link_params(self):
        link = re.search(r"http\S+", mail.outbox[-1].body).group()
        return {key: value[0] for key, value in parse_qs(urlparse(link).query).items()}

    def confirm(self, params, password="NewPass456!y"):
        return self.client.post(
            reverse("accounts:password-reset-confirm"),
            {**params, "password": password, "password_confirmation": password},
            format="json",
        )

    def test_link_changes_the_password_once(self):
        self.request_link("PARENT@example.com")
        params = self.link_params()

        first = self.confirm(params)
        second = self.confirm(params, "Another789!z")

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 400)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("NewPass456!y"))

    def test_unknown_email_gets_the_same_answer_and_no_mail(self):
        known = self.request_link("parent@example.com")
        mail.outbox.clear()
        unknown = self.request_link("nobody@example.com")

        self.assertEqual((unknown.status_code, unknown.data), (known.status_code, known.data))
        self.assertEqual(mail.outbox, [])

    def test_bad_token_and_weak_password_are_rejected(self):
        self.request_link("parent@example.com")
        params = self.link_params()

        self.assertEqual(self.confirm({**params, "token": "wrong"}).status_code, 400)
        self.assertEqual(self.confirm(params, "123").status_code, 400)

    def test_requests_are_rate_limited(self):
        statuses = [self.request_link("nobody@example.com").status_code for _ in range(6)]

        self.assertEqual(statuses, [200] * 5 + [429])
