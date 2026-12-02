from rest_framework import serializers

from .models import Block, Report, SOSAlert


def full_name(user):
    return f"{user.first_name} {user.last_name}".strip()


class SOSCreateSerializer(serializers.Serializer):
    latitude = serializers.DecimalField(
        max_digits=9, decimal_places=6, min_value=-90, max_value=90, required=False, allow_null=True
    )
    longitude = serializers.DecimalField(
        max_digits=9, decimal_places=6, min_value=-180, max_value=180, required=False, allow_null=True
    )
    note = serializers.CharField(max_length=500, required=False, allow_blank=True)

    def validate(self, attrs):
        if (attrs.get("latitude") is None) != (attrs.get("longitude") is None):
            raise serializers.ValidationError({"detail": "Send both latitude and longitude, or neither."})
        return attrs


class ReportCreateSerializer(serializers.Serializer):
    category = serializers.ChoiceField(choices=Report.Category.choices)
    details = serializers.CharField(max_length=2000)
    block = serializers.BooleanField(default=False)


class MyReportSerializer(serializers.ModelSerializer):
    """What a reporter sees. Admin notes stay private."""

    reported_name = serializers.SerializerMethodField()

    def get_reported_name(self, obj):
        return full_name(obj.reported)

    class Meta:
        model = Report
        fields = ("id", "booking", "reported_name", "category", "details", "status", "created_at")
        read_only_fields = fields


class AdminReportSerializer(MyReportSerializer):
    reporter_name = serializers.SerializerMethodField()
    reporter_role = serializers.CharField(source="reporter.role", read_only=True)

    def get_reporter_name(self, obj):
        return full_name(obj.reporter)

    class Meta(MyReportSerializer.Meta):
        fields = MyReportSerializer.Meta.fields + ("reporter_name", "reporter_role", "admin_notes", "resolved_at")
        read_only_fields = fields


class AdminSOSSerializer(serializers.ModelSerializer):
    raised_by_name = serializers.SerializerMethodField()
    raised_by_role = serializers.CharField(source="raised_by.role", read_only=True)
    raised_by_phone = serializers.CharField(source="raised_by.phone_number", read_only=True)
    parent_phone = serializers.CharField(source="booking.parent.user.phone_number", read_only=True)
    nanny_phone = serializers.CharField(source="booking.nanny.user.phone_number", read_only=True)
    emergency_contact_name = serializers.CharField(source="booking.parent.emergency_contact_name", read_only=True)
    emergency_contact_phone = serializers.CharField(source="booking.parent.emergency_contact_phone", read_only=True)

    def get_raised_by_name(self, obj):
        return full_name(obj.raised_by)

    class Meta:
        model = SOSAlert
        fields = (
            "id", "booking", "raised_by_name", "raised_by_role", "raised_by_phone", "parent_phone", "nanny_phone",
            "emergency_contact_name", "emergency_contact_phone", "latitude", "longitude", "note", "created_at",
            "resolved_at", "resolution_notes",
        )
        read_only_fields = fields


class ResolutionSerializer(serializers.Serializer):
    notes = serializers.CharField(max_length=1000)


class BlockSerializer(serializers.ModelSerializer):
    blocked_name = serializers.SerializerMethodField()

    def get_blocked_name(self, obj):
        return full_name(obj.blocked)

    class Meta:
        model = Block
        fields = ("id", "blocked_name", "created_at")
        read_only_fields = fields
