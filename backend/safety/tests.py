from datetime import timedelta

from django.core import mail
from django.urls import reverse
from django.utils import timezone

from bookings.models import Booking
from bookings.services import accept_booking, complete_booking, start_booking
from bookings.tests import BookingAPITests as Base
from care.models import NannyPresence

from .models import Block, BookingCheck, Report, SOSAlert
from .services import check_record


class SafetyTests(Base):
    def post(self, user, name, data=None, **kwargs):
        self.client.force_authenticate(user)
        namespace = "" if ":" in name else "safety:"
        return self.client.post(reverse(f"{namespace}{name}", kwargs=kwargs), data or {}, format="json")

    def accepted(self):
        return accept_booking(self.create_booking_record())

    def start(self, booking, pin, user=None):
        return self.post(user or self.nanny_user, "bookings:booking-start", {"pin": pin}, pk=booking.id)

    def wrong_pin(self, booking):
        return "0000" if check_record(booking).pin != "0000" else "1111"

    def test_nanny_needs_the_parents_pin_to_start(self):
        booking = self.accepted()
        self.client.force_authenticate(self.parent_user)
        pin = self.client.get(reverse("safety:pin", kwargs={"pk": booking.id})).data["pin"]

        self.assertEqual(self.start(booking, "").status_code, 400)
        self.assertEqual(self.start(booking, self.wrong_pin(booking)).status_code, 400)
        self.assertEqual(self.start(booking, pin).data["status"], Booking.Status.IN_PROGRESS)

    def test_only_the_parent_can_read_the_pin(self):
        booking = self.accepted()
        for user in (self.nanny_user, self.other_parent_user, self.staff_user):
            self.client.force_authenticate(user)
            self.assertEqual(self.client.get(reverse("safety:pin", kwargs={"pk": booking.id})).status_code, 404)

    def test_repeated_wrong_pins_lock_even_the_right_one(self):
        booking = self.accepted()
        for _ in range(5):
            self.start(booking, self.wrong_pin(booking))

        locked = self.start(booking, check_record(booking).pin)
        BookingCheck.objects.update(locked_until=timezone.now() - timedelta(seconds=1))
        unlocked = self.start(booking, check_record(booking).pin)

        self.assertEqual(locked.status_code, 400)
        self.assertIn("Too many", str(locked.data))
        self.assertEqual(unlocked.status_code, 200)

    def paid_and_completed(self):
        booking = self.accepted()
        self.client.force_authenticate(self.parent_user)
        payment = self.client.post(
            reverse("bookings:simulate-payment", kwargs={"pk": booking.id}),
            {"amount": str(booking.estimated_total), "method": "card", "payment_details": "4242424242424242"},
            format="json",
        ).data["id"]
        return complete_booking(start_booking(booking)), payment

    def payout(self, payment):
        return self.post(self.staff_user, "bookings:admin-payment-action", pk=payment, action="payout")

    def test_payout_waits_for_checkout_or_a_day(self):
        booking, payment = self.paid_and_completed()
        waiting = self.payout(payment)
        outsider = self.post(self.nanny_user, "checkout", pk=booking.id)
        self.post(self.parent_user, "checkout", pk=booking.id)

        self.assertEqual((waiting.status_code, outsider.status_code), (400, 404))
        self.assertEqual(self.payout(payment).status_code, 200)

    def test_payout_is_released_after_a_day_without_confirmation(self):
        booking, payment = self.paid_and_completed()
        Booking.objects.filter(pk=booking.pk).update(completed_at=timezone.now() - timedelta(hours=25))

        self.assertEqual(self.payout(payment).status_code, 200)

    def test_open_report_holds_the_payout_until_resolved(self):
        booking, payment = self.paid_and_completed()
        self.post(self.parent_user, "checkout", pk=booking.id)
        report = self.post(
            self.parent_user, "report", {"category": "safety", "details": "Left early."}, pk=booking.id
        ).data

        held = self.payout(payment)
        self.post(self.staff_user, "admin-report-action", {"notes": "Checked."}, pk=report["id"], action="resolve")

        self.assertEqual(held.status_code, 400)
        self.assertNotIn("admin_notes", report)
        self.assertEqual(self.payout(payment).status_code, 200)

    def test_sos_alerts_staff_once_and_returns_contacts(self):
        booking = self.accepted()
        profile = self.parent_user.parent_profile
        profile.emergency_contact_name, profile.emergency_contact_phone = "Gran", "+263770000000"
        profile.save()

        with self.captureOnCommitCallbacks(execute=True):
            first = self.post(self.nanny_user, "sos", {"latitude": "-17.8", "longitude": "31.04"}, pk=booking.id)
            second = self.post(self.nanny_user, "sos", pk=booking.id)

        self.assertEqual(first.data["id"], second.data["id"])
        self.assertEqual(first.data["emergency_contact_phone"], "+263770000000")
        self.assertEqual(SOSAlert.objects.count(), 1)
        self.assertEqual([message.to for message in mail.outbox], [[self.staff_user.email]])
        self.assertEqual(self.post(self.other_parent_user, "sos", pk=booking.id).status_code, 404)

    def test_sos_needs_a_current_booking_and_staff_resolve_it(self):
        pending = self.create_booking_record()
        self.assertEqual(self.post(self.parent_user, "sos", pk=pending.id).status_code, 400)
        booking = accept_booking(pending)
        alert = self.post(self.parent_user, "sos", pk=booking.id).data["id"]

        denied = self.post(self.parent_user, "admin-alert-resolve", {"notes": "x"}, pk=alert)
        resolved = self.post(self.staff_user, "admin-alert-resolve", {"notes": "Called."}, pk=alert)

        self.assertEqual((denied.status_code, resolved.status_code), (403, 200))

    def test_blocking_stops_new_bookings_and_messages_both_ways(self):
        booking = self.accepted()
        self.post(
            self.parent_user, "report", {"category": "conduct", "details": "Rude.", "block": True}, pk=booking.id
        )

        rebook = self.create_booking_via_api(start_time="14:00:00", end_time="16:00:00")
        message = self.post(self.nanny_user, "bookings:booking-message-list", {"body": "Hi"}, pk=booking.id)

        self.assertEqual((rebook.status_code, message.status_code), (400, 403))
        self.assertEqual(Report.objects.get().reported, self.nanny_user)

    def test_blocked_people_disappear_from_the_care_marketplace(self):
        Block.objects.create(blocker=self.nanny_user, blocked=self.parent_user)
        NannyPresence.objects.create(
            nanny=self.nanny_user.nanny_profile, is_online=True, latitude="-17.8", longitude="31.04"
        )
        start = timezone.localtime() + timedelta(hours=3)
        request = self.post(
            self.parent_user,
            "care:request-list",
            {
                "booking_date": start.date().isoformat(),
                "start_time": start.strftime("%H:%M"),
                "end_time": (start + timedelta(hours=2)).strftime("%H:%M"),
                "area": "Avondale",
                "latitude": "-17.8",
                "longitude": "31.04",
                "children_count": 1,
                "offered_rate": "9",
            },
        ).data

        nearby = self.client.get(reverse("care:nearby-nannies"), {"lat": "-17.8", "lng": "31.04"})
        self.client.force_authenticate(self.nanny_user)
        visible = self.client.get(reverse("care:open-requests"))
        offer = self.post(self.nanny_user, "care:offer-submit", {"rate": "9"}, pk=request["id"])

        self.assertEqual((nearby.data, visible.data, offer.status_code), ([], [], 400))

    def test_only_the_blocker_can_unblock(self):
        block = Block.objects.create(blocker=self.parent_user, blocked=self.nanny_user)
        url = reverse("safety:block-delete", kwargs={"pk": block.pk})

        self.client.force_authenticate(self.nanny_user)
        denied = self.client.delete(url)
        self.client.force_authenticate(self.parent_user)
        allowed = self.client.delete(url)

        self.assertEqual((denied.status_code, allowed.status_code), (404, 204))


# The inherited tests already run from bookings/tests.py.
for name in [name for name in vars(Base) if name.startswith("test_")]:
    setattr(SafetyTests, name, None)
del Base
