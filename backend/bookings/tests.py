from datetime import timedelta, time
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import NannyAvailability, create_role_profile_for_user

from safety.services import check_record, confirm_checkout

from .models import Booking, BookingMessage, Payment, Review, calculate_estimated_hours, calculate_estimated_total, shift_interval
from .services import accept_booking, complete_booking, start_booking


User = get_user_model()


def next_weekday(target_weekday):
    today = timezone.localdate()
    days_ahead = (target_weekday - today.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    return today + timedelta(days=days_ahead)


class BookingAPITests(APITestCase):
    def setUp(self):
        self.parent_user = User.objects.create_user(
            email="parent@example.com",
            password="StrongPass123!",
            first_name="Parent",
            last_name="User",
            role=User.Role.PARENT,
        )
        self.other_parent_user = User.objects.create_user(
            email="other-parent@example.com",
            password="StrongPass123!",
            first_name="Other",
            last_name="Parent",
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
        self.unverified_nanny_user = User.objects.create_user(
            email="unverified@example.com",
            password="StrongPass123!",
            first_name="Unverified",
            last_name="Nanny",
            role=User.Role.NANNY,
            is_verified=False,
        )
        self.staff_user = User.objects.create_user(
            email="staff@example.com",
            password="StrongPass123!",
            first_name="Staff",
            last_name="User",
            role=User.Role.ADMIN,
            is_staff=True,
        )

        for user in (
            self.parent_user,
            self.other_parent_user,
            self.nanny_user,
            self.other_nanny_user,
            self.unverified_nanny_user,
        ):
            create_role_profile_for_user(user)

        self.booking_date = next_weekday(0)
        # Run the clock at the default booking's start time so it can be started.
        clock = patch("bookings.services.current_time", return_value=shift_interval(self.booking_date, time(9, 0), time(13, 0))[0])
        self.clock = clock.start()
        self.addCleanup(clock.stop)
        self.nanny_user.nanny_profile.hourly_rate = Decimal("25.50")
        self.nanny_user.nanny_profile.save()
        self.other_nanny_user.nanny_profile.hourly_rate = Decimal("30.00")
        self.other_nanny_user.nanny_profile.save()

        for nanny in (self.nanny_user.nanny_profile, self.other_nanny_user.nanny_profile, self.unverified_nanny_user.nanny_profile):
            NannyAvailability.objects.create(
                nanny=nanny,
                day_of_week=NannyAvailability.DayOfWeek.MONDAY,
                start_time=time(8, 0),
                end_time=time(18, 0),
                is_available=True,
            )

    def pin_for(self, booking):
        return {"pin": check_record(booking).pin}

    def booking_payload(self, **overrides):
        payload = {
            "nanny": self.nanny_user.nanny_profile.id,
            "booking_date": self.booking_date.isoformat(),
            "start_time": "09:00:00",
            "end_time": "13:00:00",
            "parent_notes": "Please bring activities.",
        }
        payload.update(overrides)
        return payload

    def create_booking_via_api(self, user=None, **overrides):
        self.client.force_authenticate(user or self.parent_user)
        return self.client.post(reverse("bookings:booking-list"), self.booking_payload(**overrides), format="json")

    def create_booking_record(self, parent_user=None, nanny_user=None, start_time_value=time(9, 0), end_time_value=time(13, 0)):
        parent = (parent_user or self.parent_user).parent_profile
        nanny = (nanny_user or self.nanny_user).nanny_profile
        estimated_hours = calculate_estimated_hours(start_time_value, end_time_value)
        estimated_total = calculate_estimated_total(nanny.hourly_rate, estimated_hours)
        return Booking.objects.create(
            parent=parent,
            nanny=nanny,
            booking_date=self.booking_date,
            start_time=start_time_value,
            end_time=end_time_value,
            hourly_rate=nanny.hourly_rate,
            estimated_hours=estimated_hours,
            estimated_total=estimated_total,
        )

    def test_parent_can_create_booking_for_verified_nanny(self):
        response = self.create_booking_via_api()
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], Booking.Status.PENDING)

    def test_unverified_nanny_cannot_be_booked(self):
        response = self.create_booking_via_api(nanny=self.unverified_nanny_user.nanny_profile.id)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_nanny_outside_availability_cannot_be_booked(self):
        response = self.create_booking_via_api(start_time="07:00:00", end_time="09:00:00")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_booking_with_invalid_times_is_rejected(self):
        response = self.create_booking_via_api(start_time="09:00:00", end_time="09:00:00")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_booking_in_the_past_is_rejected(self):
        response = self.create_booking_via_api(booking_date=(timezone.localdate() - timedelta(days=1)).isoformat())
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_estimated_hours_and_total_are_calculated_correctly(self):
        response = self.create_booking_via_api(start_time="09:00:00", end_time="12:30:00")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["estimated_hours"], "3.50")
        self.assertEqual(response.data["estimated_total"], "89.25")

    def test_hourly_rate_is_captured_as_snapshot(self):
        response = self.create_booking_via_api()
        booking = Booking.objects.get(pk=response.data["id"])
        self.nanny_user.nanny_profile.hourly_rate = Decimal("45.00")
        self.nanny_user.nanny_profile.save()
        booking.refresh_from_db()
        self.assertEqual(booking.hourly_rate, Decimal("25.50"))

    def test_parent_cannot_create_booking_for_another_parent(self):
        response = self.create_booking_via_api(parent=self.other_parent_user.parent_profile.id)
        booking = Booking.objects.get(pk=response.data["id"])
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(booking.parent, self.parent_user.parent_profile)

    def test_nanny_cannot_create_bookings(self):
        response = self.create_booking_via_api(user=self.nanny_user)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_parent_sees_only_own_bookings(self):
        own_booking = self.create_booking_record(parent_user=self.parent_user)
        other_booking = self.create_booking_record(parent_user=self.other_parent_user, nanny_user=self.other_nanny_user)
        self.client.force_authenticate(self.parent_user)
        response = self.client.get(reverse("bookings:booking-list"))
        returned_ids = [item["id"] for item in response.data]
        self.assertIn(own_booking.id, returned_ids)
        self.assertNotIn(other_booking.id, returned_ids)

    def test_nanny_sees_only_assigned_bookings(self):
        own_booking = self.create_booking_record(nanny_user=self.nanny_user)
        other_booking = self.create_booking_record(nanny_user=self.other_nanny_user)
        self.client.force_authenticate(self.nanny_user)
        response = self.client.get(reverse("bookings:booking-list"))
        returned_ids = [item["id"] for item in response.data]
        self.assertIn(own_booking.id, returned_ids)
        self.assertNotIn(other_booking.id, returned_ids)

    def test_assigned_nanny_can_accept_pending_booking(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("bookings:booking-accept", kwargs={"pk": booking.id}))
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.ACCEPTED)
        self.assertIsNotNone(booking.accepted_at)

    def test_another_nanny_cannot_accept_it(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.other_nanny_user)
        response = self.client.post(reverse("bookings:booking-accept", kwargs={"pk": booking.id}))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_assigned_nanny_can_reject_pending_booking(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(
            reverse("bookings:booking-reject", kwargs={"pk": booking.id}),
            {"nanny_response_notes": "Unavailable that morning."},
            format="json",
        )
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.REJECTED)
        self.assertEqual(booking.nanny_response_notes, "Unavailable that morning.")

    def test_parent_cannot_accept_or_reject(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        accept_response = self.client.post(reverse("bookings:booking-accept", kwargs={"pk": booking.id}))
        reject_response = self.client.post(reverse("bookings:booking-reject", kwargs={"pk": booking.id}))
        self.assertEqual(accept_response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(reject_response.status_code, status.HTTP_403_FORBIDDEN)

    def test_parent_can_cancel_pending_booking(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        response = self.client.post(reverse("bookings:booking-cancel", kwargs={"pk": booking.id}))
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.CANCELLED)
        self.assertIsNotNone(booking.cancelled_at)

    def test_parent_can_cancel_accepted_booking(self):
        booking = self.create_booking_record()
        accept_booking(booking)
        self.client.force_authenticate(self.parent_user)
        response = self.client.post(reverse("bookings:booking-cancel", kwargs={"pk": booking.id}))
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.CANCELLED)

    def test_cancelled_booking_cannot_be_accepted(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        self.client.post(reverse("bookings:booking-cancel", kwargs={"pk": booking.id}))
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("bookings:booking-accept", kwargs={"pk": booking.id}))
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_accepted_booking_can_move_to_in_progress(self):
        booking = self.create_booking_record()
        accept_booking(booking)
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("bookings:booking-start", kwargs={"pk": booking.id}), self.pin_for(booking))
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.IN_PROGRESS)
        self.assertIsNotNone(booking.started_at)

    def test_in_progress_booking_can_move_to_completed(self):
        booking = self.create_booking_record()
        accept_booking(booking)
        self.client.force_authenticate(self.nanny_user)
        self.client.post(reverse("bookings:booking-start", kwargs={"pk": booking.id}), self.pin_for(booking))
        response = self.client.post(reverse("bookings:booking-complete", kwargs={"pk": booking.id}))
        booking.refresh_from_db()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(booking.status, Booking.Status.COMPLETED)
        self.assertIsNotNone(booking.completed_at)

    def test_invalid_status_transitions_are_rejected(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("bookings:booking-complete", kwargs={"pk": booking.id}))
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_overlapping_accepted_bookings_are_rejected(self):
        booking = self.create_booking_record(start_time_value=time(9, 0), end_time_value=time(12, 0))
        accept_booking(booking)
        response = self.create_booking_via_api(start_time="10:00:00", end_time="13:00:00")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_overlap_is_rechecked_during_acceptance(self):
        first = self.create_booking_record(start_time_value=time(9, 0), end_time_value=time(12, 0))
        second = self.create_booking_record(start_time_value=time(10, 0), end_time_value=time(13, 0))
        accept_booking(first)
        self.client.force_authenticate(self.nanny_user)
        response = self.client.post(reverse("bookings:booking-accept", kwargs={"pk": second.id}))
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_booking_participants_can_retrieve_detail(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        parent_response = self.client.get(reverse("bookings:booking-detail", kwargs={"pk": booking.id}))
        self.client.force_authenticate(self.nanny_user)
        nanny_response = self.client.get(reverse("bookings:booking-detail", kwargs={"pk": booking.id}))
        self.assertEqual(parent_response.status_code, status.HTTP_200_OK)
        self.assertEqual(nanny_response.status_code, status.HTTP_200_OK)

    def test_unrelated_users_cannot_retrieve_detail(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.other_parent_user)
        response = self.client.get(reverse("bookings:booking-detail", kwargs={"pk": booking.id}))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_completed_records_are_retained_and_not_deleted(self):
        booking = self.create_booking_record()
        accept_booking(booking)
        self.client.force_authenticate(self.nanny_user)
        self.client.post(reverse("bookings:booking-start", kwargs={"pk": booking.id}), self.pin_for(booking))
        self.client.post(reverse("bookings:booking-complete", kwargs={"pk": booking.id}))
        self.assertTrue(Booking.objects.filter(pk=booking.id, status=Booking.Status.COMPLETED).exists())

    def completed_booking(self):
        booking = self.create_booking_record()
        booking = accept_booking(booking)
        booking = start_booking(booking)
        return complete_booking(booking)

    def test_booking_parent_can_review_completed_booking_once_and_rating_is_recalculated(self):
        booking = self.completed_booking()
        self.client.force_authenticate(self.parent_user)

        response = self.client.post(
            reverse("bookings:booking-review", kwargs={"pk": booking.id}),
            {"rating": 5, "comment": "Excellent care and communication."},
            format="json",
        )
        duplicate = self.client.post(
            reverse("bookings:booking-review", kwargs={"pk": booking.id}),
            {"rating": 4, "comment": "Duplicate"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)
        self.nanny_user.nanny_profile.refresh_from_db()
        self.assertEqual(self.nanny_user.nanny_profile.average_rating, Decimal("5.00"))
        self.assertEqual(self.nanny_user.nanny_profile.total_reviews, 1)

    def test_non_parent_and_incomplete_booking_reviews_are_rejected(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        incomplete = self.client.post(
            reverse("bookings:booking-review", kwargs={"pk": booking.id}),
            {"rating": 5, "comment": "Too early"},
            format="json",
        )
        booking = self.completed_booking()
        self.client.force_authenticate(self.other_parent_user)
        unrelated = self.client.post(
            reverse("bookings:booking-review", kwargs={"pk": booking.id}),
            {"rating": 5, "comment": "Not my booking"},
            format="json",
        )
        self.assertEqual(incomplete.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(unrelated.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_hiding_review_removes_it_from_public_rating(self):
        booking = self.completed_booking()
        review = Review.objects.create(
            booking=booking,
            parent=booking.parent,
            nanny=booking.nanny,
            rating=4,
            comment="Good care.",
        )
        self.client.force_authenticate(self.staff_user)

        response = self.client.post(
            reverse("bookings:admin-review-action", kwargs={"pk": review.id, "action": "hide"}),
            {},
            format="json",
        )
        public = self.client.get(reverse("bookings:review-list"), {"nanny": booking.nanny_id})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(public.data, [])
        booking.nanny.refresh_from_db()
        self.assertEqual(booking.nanny.total_reviews, 0)

    def test_parent_can_complete_successful_sandbox_payment_without_storing_full_details(self):
        booking = self.completed_booking()
        self.client.force_authenticate(self.parent_user)

        response = self.client.post(
            reverse("bookings:simulate-payment", kwargs={"pk": booking.id}),
            {"amount": str(booking.estimated_total), "method": "card", "payment_details": "4242 4242 4242 4242"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], Payment.Status.SUCCEEDED)
        self.assertEqual(response.data["last_four"], "4242")
        payment = Payment.objects.get(booking=booking)
        self.assertNotIn("4242424242424242", payment.payment_label)
        self.assertEqual(payment.commission_amount, Decimal("15.30"))
        self.assertEqual(payment.nanny_net_amount, Decimal("86.70"))

    def test_sandbox_payment_rejects_wrong_amount_and_supports_deliberate_decline(self):
        booking = self.completed_booking()
        self.client.force_authenticate(self.parent_user)
        wrong_amount = self.client.post(
            reverse("bookings:simulate-payment", kwargs={"pk": booking.id}),
            {"amount": "1.00", "method": "card", "payment_details": "4242424242424242"},
            format="json",
        )
        declined = self.client.post(
            reverse("bookings:simulate-payment", kwargs={"pk": booking.id}),
            {"amount": str(booking.estimated_total), "method": "card", "payment_details": "4000000000000002"},
            format="json",
        )
        self.assertEqual(wrong_amount.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(declined.status_code, status.HTTP_200_OK)
        self.assertEqual(declined.data["status"], Payment.Status.FAILED)

    def test_staff_can_refund_before_payout_or_mark_payout_paid(self):
        first_booking = self.completed_booking()
        second_booking = self.completed_booking()
        confirm_checkout(second_booking)
        first_payment = Payment.objects.create(
            booking=first_booking,
            amount=first_booking.estimated_total,
            method=Payment.Method.CARD,
            status=Payment.Status.SUCCEEDED,
            provider_reference="SIM-REFUND",
            commission_amount=Decimal("15.30"),
            nanny_net_amount=Decimal("86.70"),
        )
        second_payment = Payment.objects.create(
            booking=second_booking,
            amount=second_booking.estimated_total,
            method=Payment.Method.CARD,
            status=Payment.Status.SUCCEEDED,
            provider_reference="SIM-PAYOUT",
            commission_amount=Decimal("15.30"),
            nanny_net_amount=Decimal("86.70"),
        )
        self.client.force_authenticate(self.staff_user)

        refunded = self.client.post(
            reverse("bookings:admin-payment-action", kwargs={"pk": first_payment.id, "action": "refund"}),
            {},
            format="json",
        )
        paid_out = self.client.post(
            reverse("bookings:admin-payment-action", kwargs={"pk": second_payment.id, "action": "payout"}),
            {},
            format="json",
        )

        self.assertEqual(refunded.data["status"], Payment.Status.REFUNDED)
        self.assertEqual(paid_out.data["payout_status"], Payment.PayoutStatus.PAID)

    def test_confirmed_booking_participants_can_message_and_recipient_read_marks_it_read(self):
        booking = accept_booking(self.create_booking_record())
        self.client.force_authenticate(self.parent_user)
        sent = self.client.post(
            reverse("bookings:booking-message-list", kwargs={"pk": booking.id}),
            {"body": " Please bring the story book. "},
            format="json",
        )
        self.assertEqual(sent.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sent.data["body"], "Please bring the story book.")

        self.client.force_authenticate(self.nanny_user)
        conversations = self.client.get(reverse("bookings:conversation-list"))
        self.assertEqual(conversations.data[0]["unread_count"], 1)
        messages = self.client.get(reverse("bookings:booking-message-list", kwargs={"pk": booking.id}))
        self.assertEqual(messages.status_code, status.HTTP_200_OK)
        self.assertFalse(messages.data[0]["is_mine"])
        self.assertIsNotNone(BookingMessage.objects.get(pk=sent.data["id"]).read_at)

    def test_pending_or_unrelated_booking_cannot_be_messaged(self):
        booking = self.create_booking_record()
        self.client.force_authenticate(self.parent_user)
        pending = self.client.post(
            reverse("bookings:booking-message-list", kwargs={"pk": booking.id}),
            {"body": "Too early"},
            format="json",
        )
        booking = accept_booking(booking)
        self.client.force_authenticate(self.other_parent_user)
        unrelated = self.client.get(reverse("bookings:booking-message-list", kwargs={"pk": booking.id}))
        self.assertEqual(pending.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(unrelated.status_code, status.HTTP_404_NOT_FOUND)

    def test_blank_messages_are_rejected_and_staff_has_no_private_conversation_access(self):
        booking = accept_booking(self.create_booking_record())
        self.client.force_authenticate(self.parent_user)
        blank = self.client.post(
            reverse("bookings:booking-message-list", kwargs={"pk": booking.id}),
            {"body": "   "},
            format="json",
        )
        self.client.force_authenticate(self.staff_user)
        staff = self.client.get(reverse("bookings:conversation-list"))
        self.assertEqual(blank.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(staff.data, [])
