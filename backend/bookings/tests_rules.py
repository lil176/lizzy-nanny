from datetime import time, timedelta

from django.urls import reverse
from rest_framework import status

from profiles.models import NannyAvailability

from .models import Booking, Payment, calculate_estimated_hours
from .services import accept_booking, start_booking
from .tests import BookingAPITests as Base


class BookingRuleTests(Base):
    """Cancellation, payout, start-window and overnight rules."""

    def pay(self, booking):
        self.client.force_authenticate(self.parent_user)
        return self.client.post(
            reverse("bookings:simulate-payment", kwargs={"pk": booking.id}),
            {"amount": str(booking.estimated_total), "method": "card", "payment_details": "4242424242424242"},
            format="json",
        )

    def cancel(self, booking, user, **data):
        self.client.force_authenticate(user)
        return self.client.post(reverse("bookings:booking-cancel", kwargs={"pk": booking.id}), data, format="json")

    def admin_action(self, payment_id, action):
        self.client.force_authenticate(self.staff_user)
        return self.client.post(
            reverse("bookings:admin-payment-action", kwargs={"pk": payment_id, "action": action}), {}, format="json"
        )

    def test_cancelling_a_paid_booking_refunds_it_and_blocks_payout(self):
        booking = accept_booking(self.create_booking_record())
        payment_id = self.pay(booking).data["id"]

        response = self.cancel(booking, self.parent_user)

        self.assertEqual(response.data["payment"]["status"], Payment.Status.REFUNDED)
        self.assertEqual(response.data["cancelled_by_role"], "parent")
        self.assertEqual(self.admin_action(payment_id, "payout").status_code, status.HTTP_400_BAD_REQUEST)

    def test_payout_waits_for_completion(self):
        booking = accept_booking(self.create_booking_record())
        payment_id = self.pay(booking).data["id"]

        response = self.admin_action(payment_id, "payout")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Payment.objects.get(pk=payment_id).payout_status, Payment.PayoutStatus.PENDING)

    def test_booking_already_paid_out_cannot_be_cancelled(self):
        booking = accept_booking(self.create_booking_record())
        payment_id = self.pay(booking).data["id"]
        Payment.objects.filter(pk=payment_id).update(payout_status=Payment.PayoutStatus.PAID)

        response = self.cancel(booking, self.parent_user)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.ACCEPTED)

    def test_nanny_needs_a_reason_to_cancel_an_accepted_booking(self):
        booking = accept_booking(self.create_booking_record())

        without_reason = self.cancel(booking, self.nanny_user, cancellation_reason="  ")
        with_reason = self.cancel(booking, self.nanny_user, cancellation_reason="Family emergency")

        self.assertEqual(without_reason.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(with_reason.data["status"], Booking.Status.CANCELLED)
        self.assertEqual(with_reason.data["cancelled_by_role"], "nanny")
        self.assertEqual(with_reason.data["cancellation_reason"], "Family emergency")

    def test_nanny_cannot_cancel_pending_or_started_bookings_and_outsiders_cannot_cancel(self):
        pending = self.create_booking_record()
        self.assertEqual(self.cancel(pending, self.nanny_user, cancellation_reason="No").status_code, 400)
        self.assertEqual(self.cancel(pending, self.other_nanny_user, cancellation_reason="No").status_code, 403)
        started = start_booking(accept_booking(pending))
        self.assertEqual(self.cancel(started, self.nanny_user, cancellation_reason="No").status_code, 400)

    def test_start_is_limited_to_the_scheduled_window(self):
        booking = accept_booking(self.create_booking_record())
        start, end = booking.scheduled_interval
        self.client.force_authenticate(self.nanny_user)
        url = reverse("bookings:booking-start", kwargs={"pk": booking.id})

        for moment in (start - timedelta(minutes=31), end + timedelta(minutes=1)):
            self.clock.return_value = moment
            self.assertEqual(self.client.post(url, self.pin_for(booking)).status_code, status.HTTP_400_BAD_REQUEST)
        self.clock.return_value = start - timedelta(minutes=30)
        self.assertEqual(self.client.post(url, self.pin_for(booking)).status_code, status.HTTP_200_OK)

    def allow_overnight(self):
        NannyAvailability.objects.filter(nanny=self.nanny_user.nanny_profile).update(
            start_time=time(18, 0), end_time=time(7, 0)
        )

    def test_overnight_booking_is_priced_across_midnight(self):
        self.allow_overnight()

        response = self.create_booking_via_api(start_time="20:00:00", end_time="06:00:00")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["estimated_hours"], "10.00")
        self.assertEqual(calculate_estimated_hours(time(23, 0), time(1, 30)), 2.5)

    def test_early_hours_booking_uses_the_previous_nights_availability(self):
        self.allow_overnight()
        tuesday = (self.booking_date + timedelta(days=1)).isoformat()

        inside = self.create_booking_via_api(booking_date=tuesday, start_time="01:00:00", end_time="05:00:00")
        outside = self.create_booking_via_api(booking_date=tuesday, start_time="06:00:00", end_time="08:00:00")

        self.assertEqual(inside.status_code, status.HTTP_201_CREATED)
        self.assertEqual(outside.status_code, status.HTTP_400_BAD_REQUEST)

    def test_overlap_is_detected_across_midnight(self):
        self.allow_overnight()
        accept_booking(self.create_booking_record(start_time_value=time(20, 0), end_time_value=time(6, 0)))
        tuesday = (self.booking_date + timedelta(days=1)).isoformat()

        response = self.create_booking_via_api(booking_date=tuesday, start_time="05:00:00", end_time="07:00:00")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("overlaps", str(response.data))


# The inherited tests already run from tests.py, so only the rules above run here.
for name in [name for name in vars(Base) if name.startswith("test_")]:
    setattr(BookingRuleTests, name, None)
del Base
