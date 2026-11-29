from rest_framework import serializers
from django.utils import timezone

from profiles.models import NannyProfile

from .models import Booking, BookingMessage, Payment, Review


class PaymentSerializer(serializers.ModelSerializer):
    parent_name = serializers.SerializerMethodField()
    nanny_name = serializers.SerializerMethodField()
    booking_status = serializers.CharField(source="booking.status", read_only=True)

    def get_parent_name(self, obj):
        return obj.booking.parent.user.first_name

    def get_nanny_name(self, obj):
        return f"{obj.booking.nanny.user.first_name} {obj.booking.nanny.user.last_name}".strip()

    class Meta:
        model = Payment
        fields = (
            "id", "booking", "booking_status", "parent_name", "nanny_name", "amount", "currency", "method", "status",
            "provider_reference", "payment_label", "last_four", "failure_reason", "commission_rate",
            "commission_amount", "nanny_net_amount", "payout_status", "paid_at", "refunded_at",
            "payout_paid_at", "created_at", "updated_at",
        )
        read_only_fields = fields


class ReviewSerializer(serializers.ModelSerializer):
    parent_name = serializers.SerializerMethodField()
    nanny_name = serializers.SerializerMethodField()

    def get_parent_name(self, obj):
        return obj.parent.user.first_name or "Parent"

    def get_nanny_name(self, obj):
        return f"{obj.nanny.user.first_name} {obj.nanny.user.last_name}".strip()

    class Meta:
        model = Review
        fields = ("id", "booking", "parent", "nanny", "parent_name", "nanny_name", "rating", "comment", "status", "created_at", "updated_at")
        read_only_fields = ("id", "booking", "parent", "nanny", "parent_name", "nanny_name", "status", "created_at", "updated_at")


class PublicReviewSerializer(serializers.ModelSerializer):
    parent_name = serializers.SerializerMethodField()

    def get_parent_name(self, obj):
        return obj.parent.user.first_name or "Parent"

    class Meta:
        model = Review
        fields = ("id", "parent_name", "rating", "comment", "created_at")
        read_only_fields = fields


class ParentSummarySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")


class NannySummarySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    first_name = serializers.CharField(source="user.first_name")
    last_name = serializers.CharField(source="user.last_name")
    average_rating = serializers.DecimalField(max_digits=3, decimal_places=2)


class BookingCreateSerializer(serializers.Serializer):
    parent = serializers.IntegerField(read_only=True)
    nanny = serializers.PrimaryKeyRelatedField(queryset=NannyProfile.objects.select_related("user").all())
    booking_date = serializers.DateField()
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    parent_notes = serializers.CharField(required=False, allow_blank=True)

    def validate_nanny(self, nanny):
        if nanny.user.role != nanny.user.Role.NANNY or not nanny.user.is_active or not nanny.user.is_verified:
            raise serializers.ValidationError("Only active verified nannies can receive bookings.")
        return nanny

    def validate_booking_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Booking date cannot be in the past.")
        return value

    def validate(self, attrs):
        if attrs["end_time"] == attrs["start_time"]:
            raise serializers.ValidationError({"end_time": "End time must differ from start time."})
        return attrs


class BookingSerializer(serializers.ModelSerializer):
    parent = ParentSummarySerializer(read_only=True)
    nanny = NannySummarySerializer(read_only=True)
    review = ReviewSerializer(read_only=True)
    payment = PaymentSerializer(read_only=True)
    cancelled_by_role = serializers.CharField(source="cancelled_by.role", read_only=True, default=None)
    checkout_confirmed_at = serializers.DateTimeField(
        source="check_record.checkout_confirmed_at", read_only=True, default=None
    )

    class Meta:
        model = Booking
        fields = (
            "id",
            "parent",
            "nanny",
            "booking_date",
            "start_time",
            "end_time",
            "status",
            "hourly_rate",
            "estimated_hours",
            "estimated_total",
            "parent_notes",
            "nanny_response_notes",
            "accepted_at",
            "rejected_at",
            "cancelled_at",
            "started_at",
            "completed_at",
            "cancelled_by_role",
            "cancellation_reason",
            "checkout_confirmed_at",
            "created_at",
            "updated_at",
            "review",
            "payment",
        )
        read_only_fields = fields


class NannyRejectActionSerializer(serializers.Serializer):
    nanny_response_notes = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True)


class EmptyActionSerializer(serializers.Serializer):
    pass


class StartActionSerializer(serializers.Serializer):
    pin = serializers.CharField(required=False, allow_blank=True, max_length=4)


class CancelActionSerializer(serializers.Serializer):
    cancellation_reason = serializers.CharField(required=False, allow_blank=True, trim_whitespace=True, max_length=500)


class BookingMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}".strip()

    def get_is_mine(self, obj):
        request = self.context.get("request")
        return bool(request and request.user.id == obj.sender_id)

    class Meta:
        model = BookingMessage
        fields = ("id", "booking", "sender", "sender_name", "is_mine", "body", "read_at", "created_at")
        read_only_fields = fields


class BookingMessageCreateSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000, trim_whitespace=True)


class ConversationSerializer(serializers.Serializer):
    booking = serializers.IntegerField(source="id")
    booking_status = serializers.CharField(source="status")
    booking_date = serializers.DateField()
    other_name = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    def _other_user(self, obj):
        user = self.context["request"].user
        return obj.nanny.user if obj.parent.user_id == user.id else obj.parent.user

    def get_other_name(self, obj):
        user = self._other_user(obj)
        return f"{user.first_name} {user.last_name}".strip()

    def get_last_message(self, obj):
        message = obj.messages.select_related("sender").last()
        return BookingMessageSerializer(message, context=self.context).data if message else None

    def get_unread_count(self, obj):
        return obj.messages.exclude(sender=self.context["request"].user).filter(read_at__isnull=True).count()
