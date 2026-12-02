from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.utils import timezone
from decimal import Decimal, ROUND_HALF_UP
import uuid

from profiles.models import create_role_profile_for_user
from safety.services import is_blocked, payout_blocker, verify_pin

from .models import Booking, BookingMessage, Payment, Review
from .permissions import IsParent, IsStaffOrBookingParticipant
from .serializers import BookingCreateSerializer, BookingMessageCreateSerializer, BookingMessageSerializer, BookingSerializer, CancelActionSerializer, ConversationSerializer, EmptyActionSerializer, NannyRejectActionSerializer, PaymentSerializer, PublicReviewSerializer, ReviewSerializer, StartActionSerializer
from .services import accept_booking, cancel_booking, complete_booking, create_booking, recalculate_nanny_rating, reject_booking, start_booking


class BookingListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return BookingCreateSerializer
        return BookingSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated(), IsParent()]
        return super().get_permissions()

    def get_queryset(self):
        queryset = Booking.objects.select_related("parent__user", "nanny__user")
        user = self.request.user

        if user.is_staff:
            queryset = queryset.all()
        elif user.role == user.Role.PARENT:
            create_role_profile_for_user(user)
            queryset = queryset.filter(parent=user.parent_profile)
        elif user.role == user.Role.NANNY:
            create_role_profile_for_user(user)
            queryset = queryset.filter(nanny=user.nanny_profile)
        else:
            queryset = queryset.none()

        status_filter = self.request.query_params.get("status")
        booking_date = self.request.query_params.get("booking_date")
        date_from = self.request.query_params.get("date_from")
        date_to = self.request.query_params.get("date_to")
        nanny = self.request.query_params.get("nanny")
        parent = self.request.query_params.get("parent")

        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if booking_date:
            queryset = queryset.filter(booking_date=booking_date)
        if date_from:
            queryset = queryset.filter(booking_date__gte=date_from)
        if date_to:
            queryset = queryset.filter(booking_date__lte=date_to)
        if nanny:
            queryset = queryset.filter(nanny_id=nanny)
        if parent and user.is_staff:
            queryset = queryset.filter(parent_id=parent)

        return queryset.order_by("booking_date", "start_time", "-created_at")

    def create(self, request, *args, **kwargs):
        create_role_profile_for_user(request.user)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = create_booking(
            parent=request.user.parent_profile,
            nanny=serializer.validated_data["nanny"],
            booking_date=serializer.validated_data["booking_date"],
            start_time=serializer.validated_data["start_time"],
            end_time=serializer.validated_data["end_time"],
            parent_notes=serializer.validated_data.get("parent_notes", ""),
        )
        return Response(BookingSerializer(booking, context={"request": request}).data, status=status.HTTP_201_CREATED)


class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated, IsStaffOrBookingParticipant]
    queryset = Booking.objects.select_related("parent__user", "nanny__user")


class BookingActionView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsStaffOrBookingParticipant]
    action_serializer_class = EmptyActionSerializer
    service_function = None

    def post(self, request, pk):
        booking = generics.get_object_or_404(Booking.objects.select_related("parent__user", "nanny__user"), pk=pk)
        self.check_object_permissions(request, booking)
        self.validate_actor(request.user, booking)
        serializer = self.action_serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = self.perform_action(booking, serializer.validated_data)
        return Response(BookingSerializer(booking, context={"request": request}).data)

    def validate_actor(self, user, booking):
        return None

    def perform_action(self, booking, validated_data):
        return self.service_function(booking)


class AcceptBookingView(BookingActionView):
    service_function = staticmethod(accept_booking)

    def validate_actor(self, user, booking):
        if booking.nanny.user_id != user.id:
            raise PermissionDenied("Only the assigned nanny can accept this booking.")


class RejectBookingView(BookingActionView):
    action_serializer_class = NannyRejectActionSerializer

    def validate_actor(self, user, booking):
        if booking.nanny.user_id != user.id:
            raise PermissionDenied("Only the assigned nanny can reject this booking.")

    def perform_action(self, booking, validated_data):
        return reject_booking(booking, validated_data.get("nanny_response_notes", ""))


class CancelBookingView(BookingActionView):
    action_serializer_class = CancelActionSerializer

    def validate_actor(self, user, booking):
        if user.id not in {booking.parent.user_id, booking.nanny.user_id}:
            raise PermissionDenied("Only the booking parent or the assigned nanny can cancel it.")

    def perform_action(self, booking, validated_data):
        return cancel_booking(booking, self.request.user, validated_data.get("cancellation_reason", ""))


class StartBookingView(BookingActionView):
    action_serializer_class = StartActionSerializer

    def validate_actor(self, user, booking):
        if not user.is_staff and booking.nanny.user_id != user.id:
            raise PermissionDenied("Only the assigned nanny or staff can start this booking.")

    def perform_action(self, booking, validated_data):
        # The parent's PIN proves the nanny arrived. Staff can start a booking without it.
        if not self.request.user.is_staff and booking.status == Booking.Status.ACCEPTED:
            error = verify_pin(booking, validated_data.get("pin", ""))
            if error:
                raise ValidationError({"pin": [error]})
        return start_booking(booking)


class CompleteBookingView(BookingActionView):
    service_function = staticmethod(complete_booking)

    def validate_actor(self, user, booking):
        if not user.is_staff and booking.nanny.user_id != user.id:
            raise PermissionDenied("Only the assigned nanny or staff can complete this booking.")


class BookingReviewCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        booking = generics.get_object_or_404(Booking.objects.select_related("parent__user", "nanny__user"), pk=pk)
        if request.user.role != request.user.Role.PARENT or booking.parent.user_id != request.user.id:
            raise PermissionDenied("Only the booking parent may review this completed booking.")
        if booking.status != Booking.Status.COMPLETED:
            return Response({"detail": "Reviews may only be created for completed bookings."}, status=status.HTTP_400_BAD_REQUEST)
        if hasattr(booking, "review"):
            return Response({"detail": "This booking has already been reviewed."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ReviewSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        review = serializer.save(booking=booking, parent=booking.parent, nanny=booking.nanny)
        recalculate_nanny_rating(booking.nanny)
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class PublicReviewListView(generics.ListAPIView):
    serializer_class = PublicReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Review.objects.filter(
            status=Review.Status.PUBLISHED,
            nanny_id=self.request.query_params.get("nanny"),
        ).select_related("parent__user")


class AdminReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = Review.objects.select_related("parent__user", "nanny__user", "booking")


class AdminReviewActionView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk, action):
        review = generics.get_object_or_404(Review.objects.select_related("nanny"), pk=pk)
        if action not in {"hide", "publish"}:
            return Response({"detail": "Unknown moderation action."}, status=status.HTTP_400_BAD_REQUEST)
        review.status = Review.Status.HIDDEN if action == "hide" else Review.Status.PUBLISHED
        review.moderated_by = request.user
        review.moderated_at = timezone.now()
        review.save()
        recalculate_nanny_rating(review.nanny)
        return Response(ReviewSerializer(review).data)


class SimulatePaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        # Locked so that a cancellation cannot slip in between the status check and the payment.
        booking = generics.get_object_or_404(Booking.objects.select_for_update(), pk=pk)
        if request.user.role != request.user.Role.PARENT or booking.parent.user_id != request.user.id:
            raise PermissionDenied("Only the booking parent may make this sandbox payment.")
        if booking.status not in {Booking.Status.ACCEPTED, Booking.Status.COMPLETED}:
            return Response({"detail": "Sandbox payment requires an accepted or completed booking."}, status=status.HTTP_400_BAD_REQUEST)
        if hasattr(booking, "payment") and booking.payment.status in {Payment.Status.SUCCEEDED, Payment.Status.REFUNDED}:
            return Response({"detail": "This booking already has a completed sandbox payment."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            entered_amount = Decimal(str(request.data.get("amount", ""))).quantize(Decimal("0.01"))
        except Exception:
            return Response({"amount": ["Enter a valid dummy amount."]}, status=status.HTTP_400_BAD_REQUEST)
        if entered_amount != booking.estimated_total:
            return Response({"amount": [f"Amount must match the server total of {booking.estimated_total}."]}, status=status.HTTP_400_BAD_REQUEST)

        method = request.data.get("method")
        if method not in Payment.Method.values:
            return Response({"method": ["Choose a supported sandbox method."]}, status=status.HTTP_400_BAD_REQUEST)
        raw_identifier = "".join(character for character in str(request.data.get("payment_details", "")) if character.isdigit())
        if len(raw_identifier) < 8:
            return Response({"payment_details": ["Enter valid dummy payment details."]}, status=status.HTTP_400_BAD_REQUEST)

        declined = raw_identifier.endswith("0002") or raw_identifier.endswith("0000")
        commission = (entered_amount * Decimal("0.15")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        payment, _ = Payment.objects.update_or_create(
            booking=booking,
            defaults={
                "amount": entered_amount,
                "method": method,
                "status": Payment.Status.FAILED if declined else Payment.Status.SUCCEEDED,
                "provider_reference": f"SIM-{uuid.uuid4().hex[:12].upper()}",
                "payment_label": "Dummy Visa" if method == Payment.Method.CARD else Payment.Method(method).label,
                "last_four": raw_identifier[-4:],
                "failure_reason": "Sandbox decline triggered by test details." if declined else "",
                "commission_amount": commission if not declined else Decimal("0.00"),
                "nanny_net_amount": entered_amount - commission if not declined else Decimal("0.00"),
                "payout_status": Payment.PayoutStatus.PENDING if not declined else Payment.PayoutStatus.NOT_APPLICABLE,
                "paid_at": None if declined else timezone.now(),
            },
        )
        return Response(PaymentSerializer(payment).data, status=status.HTTP_200_OK if declined else status.HTTP_201_CREATED)


class PaymentListView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Payment.objects.select_related("booking__parent__user", "booking__nanny__user")
        user = self.request.user
        if user.is_staff:
            return queryset
        if user.role == user.Role.PARENT:
            return queryset.filter(booking__parent__user=user)
        if user.role == user.Role.NANNY:
            return queryset.filter(booking__nanny__user=user)
        return queryset.none()


class AdminPaymentActionView(APIView):
    permission_classes = [permissions.IsAdminUser]

    @transaction.atomic
    def post(self, request, pk, action):
        # Lock the booking before the payment, the same order cancellation uses.
        booking = generics.get_object_or_404(Booking.objects.select_for_update(), payment__pk=pk)
        payment = Payment.objects.select_for_update().get(pk=pk)
        if action == "refund":
            if payment.status != Payment.Status.SUCCEEDED or payment.payout_status == Payment.PayoutStatus.PAID:
                return Response({"detail": "Only succeeded, unpaid-out payments can be refunded."}, status=status.HTTP_400_BAD_REQUEST)
            payment.mark_refunded()
        elif action == "payout":
            if payment.status != Payment.Status.SUCCEEDED or payment.payout_status != Payment.PayoutStatus.PENDING:
                return Response({"detail": "Only succeeded payments with pending payouts can be paid out."}, status=status.HTTP_400_BAD_REQUEST)
            if booking.status != Booking.Status.COMPLETED:
                return Response({"detail": "Only completed bookings can be paid out."}, status=status.HTTP_400_BAD_REQUEST)
            blocker = payout_blocker(booking)
            if blocker:
                return Response({"detail": blocker}, status=status.HTTP_400_BAD_REQUEST)
            payment.payout_status = Payment.PayoutStatus.PAID
            payment.payout_paid_at = timezone.now()
        else:
            return Response({"detail": "Unknown sandbox payment action."}, status=status.HTTP_400_BAD_REQUEST)
        payment.save()
        return Response(PaymentSerializer(payment).data)


def message_booking_queryset(user):
    queryset = Booking.objects.select_related("parent__user", "nanny__user").filter(
        status__in=[Booking.Status.ACCEPTED, Booking.Status.IN_PROGRESS, Booking.Status.COMPLETED]
    )
    if user.role == user.Role.PARENT:
        return queryset.filter(parent__user=user)
    if user.role == user.Role.NANNY:
        return queryset.filter(nanny__user=user)
    return queryset.none()


class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return message_booking_queryset(self.request.user).order_by("-updated_at")


class BookingMessageListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_booking(self, request, pk):
        return generics.get_object_or_404(message_booking_queryset(request.user), pk=pk)

    def get(self, request, pk):
        booking = self.get_booking(request, pk)
        BookingMessage.objects.filter(booking=booking, read_at__isnull=True).exclude(sender=request.user).update(
            read_at=timezone.now()
        )
        messages = booking.messages.select_related("sender").all()
        return Response(BookingMessageSerializer(messages, many=True, context={"request": request}).data)

    def post(self, request, pk):
        booking = self.get_booking(request, pk)
        if is_blocked(booking.parent.user, booking.nanny.user):
            raise PermissionDenied("Messaging is off because one of you has blocked the other.")
        serializer = BookingMessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = BookingMessage.objects.create(
            booking=booking,
            sender=request.user,
            body=serializer.validated_data["body"],
        )
        booking.save(update_fields=["updated_at"])
        return Response(
            BookingMessageSerializer(message, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
