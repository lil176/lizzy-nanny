from rest_framework import serializers
from rest_framework.reverse import reverse

from profiles.models import NannyProfile

from .models import NannyVerification, VerificationDocument
from .services import assert_can_edit_verification


class VerificationDocumentMetadataSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = VerificationDocument
        fields = ("id", "document_type", "uploaded_at", "updated_at", "file_url")
        read_only_fields = fields

    def get_file_url(self, obj):
        request = self.context.get("request")
        return reverse("verification:document-file", kwargs={"pk": obj.id}, request=request)


class VerificationDocumentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = VerificationDocument
        fields = ("id", "document_type", "file", "uploaded_at", "updated_at")
        read_only_fields = ("id", "uploaded_at", "updated_at")

    def validate(self, attrs):
        verification = self.context["verification"]
        assert_can_edit_verification(verification)
        return attrs


class NannyVerificationSerializer(serializers.ModelSerializer):
    documents = VerificationDocumentMetadataSerializer(many=True, read_only=True)

    class Meta:
        model = NannyVerification
        fields = (
            "id",
            "status",
            "submitted_at",
            "reviewed_at",
            "rejection_notes",
            "documents",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class NannyVerificationUpdateSerializer(NannyVerificationSerializer):
    def validate(self, attrs):
        assert_can_edit_verification(self.instance)
        return attrs


class AdminNannyProfileSummarySerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    is_verified = serializers.BooleanField(source="user.is_verified", read_only=True)

    class Meta:
        model = NannyProfile
        fields = ("id", "email", "first_name", "last_name", "is_verified")
        read_only_fields = fields


class AdminVerificationListSerializer(serializers.ModelSerializer):
    nanny = AdminNannyProfileSummarySerializer(read_only=True)
    reviewed_by_email = serializers.EmailField(source="reviewed_by.email", read_only=True, allow_null=True)
    document_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = NannyVerification
        fields = (
            "id",
            "nanny",
            "status",
            "submitted_at",
            "reviewed_at",
            "reviewed_by_email",
            "document_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class AdminVerificationDetailSerializer(AdminVerificationListSerializer):
    documents = VerificationDocumentMetadataSerializer(many=True, read_only=True)
    rejection_notes = serializers.CharField(read_only=True)

    class Meta(AdminVerificationListSerializer.Meta):
        fields = AdminVerificationListSerializer.Meta.fields + ("rejection_notes", "documents")


class ApprovalActionSerializer(serializers.Serializer):
    pass


class RejectionActionSerializer(serializers.Serializer):
    rejection_notes = serializers.CharField(allow_blank=False, trim_whitespace=True)

