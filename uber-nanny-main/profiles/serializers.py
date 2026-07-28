from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from .models import Language, NannyAvailability, NannyProfile, NannyQualification, ParentFavourite, ParentProfile, Skill


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ("id", "name", "created_at")
        read_only_fields = fields


class LanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Language
        fields = ("id", "name", "created_at")
        read_only_fields = fields


class ParentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParentProfile
        fields = (
            "id",
            "user",
            "profile_photo",
            "address",
            "emergency_contact_name",
            "emergency_contact_phone",
            "latitude",
            "longitude",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "created_at", "updated_at")

    def validate(self, attrs):
        user = getattr(self.instance, "user", self.context["request"].user)
        if user.role != user.Role.PARENT:
            raise serializers.ValidationError("Parent profiles may only be managed by parent users.")
        return attrs


class NannyAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = NannyAvailability
        fields = (
            "id",
            "nanny",
            "day_of_week",
            "start_time",
            "end_time",
            "is_available",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "nanny", "created_at", "updated_at")

    def validate(self, attrs):
        nanny_profile = getattr(self.instance, "nanny", self.context["request"].user.nanny_profile)
        candidate = self.instance or NannyAvailability(nanny=nanny_profile)

        for field in ("day_of_week", "start_time", "end_time", "is_available"):
            if field in attrs:
                setattr(candidate, field, attrs[field])

        candidate.nanny = nanny_profile
        try:
            candidate.full_clean()
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, "message_dict") else exc.messages)
        return attrs


class NannyQualificationSerializer(serializers.ModelSerializer):
    nanny_name = serializers.SerializerMethodField()
    nanny_email = serializers.EmailField(source="nanny.user.email", read_only=True)

    def get_nanny_name(self, obj):
        return f"{obj.nanny.user.first_name} {obj.nanny.user.last_name}".strip()

    class Meta:
        model = NannyQualification
        fields = (
            "id", "nanny", "title", "issuer", "issued_on", "expires_on", "status",
            "rejection_notes", "reviewed_by", "reviewed_at", "nanny_name", "nanny_email", "created_at", "updated_at",
        )
        read_only_fields = (
            "id", "nanny", "status", "rejection_notes", "reviewed_by", "reviewed_at", "nanny_name", "nanny_email", "created_at", "updated_at",
        )

    def validate(self, attrs):
        issued_on = attrs.get("issued_on", getattr(self.instance, "issued_on", None))
        expires_on = attrs.get("expires_on", getattr(self.instance, "expires_on", None))
        if issued_on and expires_on and expires_on < issued_on:
            raise serializers.ValidationError({"expires_on": "Expiry date cannot be earlier than the issue date."})
        return attrs


class PublicQualificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = NannyQualification
        fields = ("id", "title", "issuer", "issued_on", "expires_on")
        read_only_fields = fields


class NannyProfileSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    languages = LanguageSerializer(many=True, read_only=True)
    skill_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Skill.objects.all(),
        write_only=True,
        required=False,
        source="skills",
    )
    language_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Language.objects.all(),
        write_only=True,
        required=False,
        source="languages",
    )
    availability = NannyAvailabilitySerializer(many=True, source="availability_entries", read_only=True)
    qualifications = NannyQualificationSerializer(many=True, read_only=True)

    class Meta:
        model = NannyProfile
        fields = (
            "id",
            "user",
            "profile_photo",
            "bio",
            "date_of_birth",
            "service_area",
            "experience_years",
            "hourly_rate",
            "latitude",
            "longitude",
            "availability_status",
            "average_rating",
            "total_reviews",
            "skills",
            "skill_ids",
            "languages",
            "language_ids",
            "availability",
            "qualifications",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user", "average_rating", "total_reviews", "created_at", "updated_at", "availability")

    def validate_date_of_birth(self, value):
        if value and value > timezone.localdate():
            raise serializers.ValidationError("Date of birth cannot be in the future.")
        return value

    def validate(self, attrs):
        user = getattr(self.instance, "user", self.context["request"].user)
        if user.role != user.Role.NANNY:
            raise serializers.ValidationError("Nanny profiles may only be managed by nanny users.")
        return attrs

    def update(self, instance, validated_data):
        skills = validated_data.pop("skills", None)
        languages = validated_data.pop("languages", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if skills is not None:
            instance.skills.set(skills)
        if languages is not None:
            instance.languages.set(languages)
        return instance


class NannyPublicSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    skills = SkillSerializer(many=True, read_only=True)
    languages = LanguageSerializer(many=True, read_only=True)
    availability = NannyAvailabilitySerializer(many=True, source="availability_entries", read_only=True)
    age_range = serializers.CharField(read_only=True)
    qualifications = serializers.SerializerMethodField()

    def get_qualifications(self, obj):
        verified = obj.qualifications.filter(status=NannyQualification.Status.VERIFIED)
        return PublicQualificationSerializer(verified, many=True).data

    class Meta:
        model = NannyProfile
        fields = (
            "id",
            "first_name",
            "last_name",
            "profile_photo",
            "bio",
            "age_range",
            "service_area",
            "experience_years",
            "hourly_rate",
            "availability_status",
            "average_rating",
            "total_reviews",
            "skills",
            "languages",
            "availability",
            "qualifications",
        )
        read_only_fields = fields


class ParentFavouriteSerializer(serializers.ModelSerializer):
    nanny = NannyPublicSerializer(read_only=True)
    nanny_id = serializers.PrimaryKeyRelatedField(
        queryset=NannyProfile.objects.filter(user__is_verified=True),
        source="nanny",
        write_only=True,
    )

    class Meta:
        model = ParentFavourite
        fields = ("id", "nanny", "nanny_id", "created_at")
        read_only_fields = ("id", "nanny", "created_at")

    def validate_nanny_id(self, nanny):
        request = self.context.get("request")
        if request and hasattr(request.user, "parent_profile"):
            if ParentFavourite.objects.filter(parent=request.user.parent_profile, nanny=nanny).exists():
                raise serializers.ValidationError("This nanny is already in your favourites.")
        return nanny
