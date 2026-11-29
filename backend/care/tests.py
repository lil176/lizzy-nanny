from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from bookings.models import Booking
from profiles.models import create_role_profile_for_user

from .models import CareRequest, NannyPresence, Offer

User = get_user_model()


class CareFlowTests(APITestCase):
    def setUp(self):
        self.parent = self.user("parent@example.com", User.Role.PARENT)
        self.other_parent = self.user("other@example.com", User.Role.PARENT)
        self.nanny = self.user("nanny@example.com", User.Role.NANNY, verified=True)
        self.second_nanny = self.user("second@example.com", User.Role.NANNY, verified=True)
        self.unverified = self.user("new@example.com", User.Role.NANNY)

    def user(self, email, role, verified=False):
        user = User.objects.create_user(
            email=email, password="StrongPass123!", first_name=email.split("@")[0], last_name="Surname",
            role=role, is_verified=verified,
        )
        create_role_profile_for_user(user)
        return user

    def call(self, user, method, name, data=None, **kwargs):
        self.client.force_authenticate(user)
        url = reverse(f"care:{name}", kwargs=kwargs)
        if method == "get":
            return self.client.get(url, data)
        return getattr(self.client, method)(url, data or {}, format="json")

    def payload(self, hours_ahead=3, **overrides):
        start = timezone.localtime() + timedelta(hours=hours_ahead)
        payload = {
            "booking_date": start.date().isoformat(),
            "start_time": start.strftime("%H:%M"),
            "end_time": (start + timedelta(hours=4)).strftime("%H:%M"),
            "area": "Avondale",
            "latitude": "-17.801234",
            "longitude": "31.041234",
            "children_count": 2,
            "notes": "Peanut allergy.",
            "offered_rate": "8.00",
        }
        payload.update(overrides)
        return payload

    def make_request(self, **overrides):
        response = self.call(self.parent, "post", "request-list", self.payload(**overrides))
        self.assertEqual(response.status_code, 201, response.data)
        return response.data["id"]

    def offer(self, nanny, request_id, rate="9.50"):
        return self.call(nanny, "post", "offer-submit", {"rate": rate}, pk=request_id)

    def decide(self, offer_id, action="accept", user=None):
        return self.call(user or self.parent, "post", "offer-decision", pk=offer_id, action=action)

    def go_online(self, nanny, latitude="-17.790000", longitude="31.050000"):
        data = {"is_online": True, "latitude": latitude, "longitude": longitude}
        return self.call(nanny, "put", "presence", data)

    def test_accepting_a_counter_offer_books_at_that_rate_and_closes_other_offers(self):
        request_id = self.make_request()
        counter = self.offer(self.nanny, request_id, "9.50").data["id"]
        other = self.offer(self.second_nanny, request_id, "8.00").data["id"]

        response = self.decide(counter)

        self.assertEqual(response.status_code, 201, response.data)
        booking = Booking.objects.get(pk=response.data["id"])
        self.assertEqual(
            (booking.status, booking.hourly_rate, booking.estimated_total),
            (Booking.Status.ACCEPTED, Decimal("9.50"), Decimal("38.00")),
        )
        self.assertIn("2 children", booking.parent_notes)
        self.assertEqual(Offer.objects.get(pk=other).status, Offer.Status.DECLINED)
        self.assertEqual(CareRequest.objects.get(pk=request_id).booking, booking)
        self.assertEqual(self.decide(other).status_code, 400)

    def test_only_the_owner_can_decide_and_only_verified_nannies_can_offer(self):
        request_id = self.make_request()
        offer_id = self.offer(self.nanny, request_id).data["id"]

        self.assertEqual(self.decide(offer_id, user=self.other_parent).status_code, 404)
        self.assertEqual(self.offer(self.unverified, request_id).status_code, 400)
        self.assertEqual(self.call(self.unverified, "get", "open-requests").status_code, 403)
        self.assertEqual(self.call(self.nanny, "post", "request-list", self.payload()).status_code, 403)

    def test_nannies_see_only_coarse_details(self):
        self.make_request()
        self.go_online(self.nanny)

        item = self.call(self.nanny, "get", "open-requests").data[0]

        self.assertEqual((item["latitude"], item["longitude"]), (-17.8, 31.04))
        self.assertEqual(item["parent_first_name"], "parent")
        self.assertNotIn("Surname", str(item))
        self.assertIsNotNone(item["distance_km"])

    def test_distant_requests_are_hidden_from_an_online_nanny(self):
        self.make_request()
        self.go_online(self.nanny, "-20.150000", "28.580000")

        self.assertEqual(self.call(self.nanny, "get", "open-requests").data, [])

    def test_offers_are_limited_and_can_be_withdrawn(self):
        request_id = self.make_request()
        statuses = [self.offer(self.nanny, request_id, rate).status_code for rate in ("12", "11", "10", "9")]
        offer = Offer.objects.get()

        withdrawn = self.call(self.nanny, "post", "offer-withdraw", pk=offer.pk)

        self.assertEqual(statuses, [201, 201, 201, 400])
        self.assertEqual(withdrawn.data["status"], "withdrawn")
        self.assertEqual(self.decide(offer.pk).status_code, 400)

    def test_expired_and_cancelled_requests_take_no_offers(self):
        expired = self.make_request()
        CareRequest.objects.filter(pk=expired).update(expires_at=timezone.now() - timedelta(minutes=1))
        cancelled = self.make_request()
        self.call(self.parent, "post", "request-cancel", pk=cancelled)

        self.assertEqual(self.offer(self.nanny, expired).status_code, 400)
        self.assertEqual(self.offer(self.nanny, cancelled).status_code, 400)
        statuses = {item["id"]: item["status"] for item in self.call(self.parent, "get", "request-list").data}
        self.assertEqual(statuses, {expired: "expired", cancelled: "cancelled"})

    def test_request_limit_and_past_start(self):
        for _ in range(3):
            self.make_request()

        self.assertEqual(self.call(self.parent, "post", "request-list", self.payload()).status_code, 400)
        past = self.call(self.other_parent, "post", "request-list", self.payload(hours_ahead=-1))
        self.assertEqual(past.status_code, 400)

    def test_a_booked_nanny_cannot_be_double_booked(self):
        first, second = self.make_request(), self.make_request()
        first_offer = self.offer(self.nanny, first).data["id"]
        second_offer = self.offer(self.nanny, second).data["id"]
        self.decide(first_offer)

        self.assertEqual(self.decide(second_offer).status_code, 400)
        self.assertEqual(Booking.objects.count(), 1)

    def test_nearby_map_shows_fresh_online_verified_nannies_approximately(self):
        self.go_online(self.nanny, "-17.791234", "31.051234")
        self.go_online(self.second_nanny)
        self.go_online(self.unverified)
        NannyPresence.objects.filter(nanny=self.second_nanny.nanny_profile).update(
            updated_at=timezone.now() - timedelta(minutes=6)
        )
        origin = {"lat": "-17.8", "lng": "31.04"}

        response = self.call(self.parent, "get", "nearby-nannies", origin)

        self.assertEqual([item["nanny"] for item in response.data], [self.nanny.nanny_profile.id])
        self.assertEqual((response.data[0]["latitude"], response.data[0]["longitude"]), (-17.79, 31.05))
        self.assertEqual(self.call(self.nanny, "get", "nearby-nannies", origin).status_code, 403)

    def test_going_offline_erases_the_position(self):
        self.go_online(self.nanny)

        self.call(self.nanny, "put", "presence", {"is_online": False, "latitude": "-17.79", "longitude": "31.05"})

        presence = NannyPresence.objects.get(nanny=self.nanny.nanny_profile)
        self.assertEqual((presence.is_online, presence.latitude, presence.longitude), (False, None, None))

    def booked(self, hours_ahead):
        offer_id = self.offer(self.nanny, self.make_request(hours_ahead=hours_ahead)).data["id"]
        return self.decide(offer_id).data["id"]

    def test_tracking_is_exact_only_near_the_job_and_only_for_participants(self):
        later = self.booked(hours_ahead=12)
        soon = self.booked(hours_ahead=0.5)
        self.go_online(self.nanny, "-17.791234", "31.051234")

        early = self.call(self.parent, "get", "tracking", pk=later).data
        live = self.call(self.parent, "get", "tracking", pk=soon).data

        self.assertEqual((early["can_track"], early["nanny"], early["destination"]), (False, None, None))
        self.assertEqual(live["nanny"]["latitude"], -17.791234)
        self.assertEqual(live["destination"]["latitude"], -17.801234)
        self.assertEqual(self.call(self.other_parent, "get", "tracking", pk=soon).status_code, 404)
        self.assertEqual(self.call(self.second_nanny, "get", "tracking", pk=soon).status_code, 404)

    def test_tracking_stops_when_the_booking_is_cancelled(self):
        booking_id = self.booked(hours_ahead=0.5)
        self.go_online(self.nanny)
        self.client.force_authenticate(self.parent)
        self.client.post(reverse("bookings:booking-cancel", kwargs={"pk": booking_id}), {}, format="json")

        response = self.call(self.parent, "get", "tracking", pk=booking_id)

        self.assertFalse(response.data["can_track"])
        self.assertIsNone(response.data["nanny"])
