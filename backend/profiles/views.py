from django.db.models import Prefetch
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .ai import AIUnavailable, draft_bio
from .models import Language, NannyAvailability, NannyProfile, NannyQualification, ParentFavourite, ParentProfile, Skill, create_role_profile_for_user
from .permissions import IsNannyUser, IsParentUser
from .serializers import (
    NannyAvailabilitySerializer,
    NannyProfileSerializer,
    NannyPublicSerializer,
    ParentProfileSerializer,
    NannyQualificationSerializer,
    ParentFavouriteSerializer,
    LanguageSerializer,
    SkillSerializer,
)


class SkillListView(generics.ListAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]


class LanguageListView(generics.ListAPIView):
    queryset = Language.objects.all()
    serializer_class = LanguageSerializer
    permission_classes = [permissions.AllowAny]


class CurrentProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, serializer_class = self._resolve_profile(request.user)
        if profile is None:
            return Response({"detail": "No role-specific profile exists for admin users."}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer_class(profile, context={"request": request}).data)

    def patch(self, request):
        profile, serializer_class = self._resolve_profile(request.user)
        if profile is None:
            return Response({"detail": "No role-specific profile exists for admin users."}, status=status.HTTP_404_NOT_FOUND)
        serializer = serializer_class(profile, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @staticmethod
    def _resolve_profile(user):
        if user.role == user.Role.PARENT:
            create_role_profile_for_user(user)
            return user.parent_profile, ParentProfileSerializer
        if user.role == user.Role.NANNY:
            create_role_profile_for_user(user)
            return user.nanny_profile, NannyProfileSerializer
        return None, None


class MyAvailabilityListCreateView(generics.ListCreateAPIView):
    serializer_class = NannyAvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated, IsNannyUser]

    def get_queryset(self):
        create_role_profile_for_user(self.request.user)
        return self.request.user.nanny_profile.availability_entries.all()

    def perform_create(self, serializer):
        create_role_profile_for_user(self.request.user)
        serializer.save(nanny=self.request.user.nanny_profile)


class MyAvailabilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = NannyAvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated, IsNannyUser]

    def get_queryset(self):
        create_role_profile_for_user(self.request.user)
        return self.request.user.nanny_profile.availability_entries.all()


class MyQualificationListCreateView(generics.ListCreateAPIView):
    serializer_class = NannyQualificationSerializer
    permission_classes = [permissions.IsAuthenticated, IsNannyUser]

    def get_queryset(self):
        create_role_profile_for_user(self.request.user)
        return self.request.user.nanny_profile.qualifications.all()

    def perform_create(self, serializer):
        create_role_profile_for_user(self.request.user)
        serializer.save(nanny=self.request.user.nanny_profile)


class MyQualificationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = NannyQualificationSerializer
    permission_classes = [permissions.IsAuthenticated, IsNannyUser]

    def get_queryset(self):
        return self.request.user.nanny_profile.qualifications.exclude(status=NannyQualification.Status.VERIFIED)


class AdminQualificationListView(generics.ListAPIView):
    serializer_class = NannyQualificationSerializer
    permission_classes = [permissions.IsAuthenticated, permissions.IsAdminUser]

    def get_queryset(self):
        return NannyQualification.objects.select_related("nanny__user", "reviewed_by").filter(
            status=self.request.query_params.get("status", NannyQualification.Status.PENDING)
        )


class AdminQualificationActionView(APIView):
    permission_classes = [permissions.IsAuthenticated, permissions.IsAdminUser]

    def post(self, request, pk, action):
        qualification = generics.get_object_or_404(NannyQualification, pk=pk)
        if qualification.status != NannyQualification.Status.PENDING:
            return Response({"detail": "Only pending qualifications may be reviewed."}, status=status.HTTP_400_BAD_REQUEST)
        if action == "verify":
            qualification.status = NannyQualification.Status.VERIFIED
            qualification.rejection_notes = ""
        elif action == "reject":
            notes = str(request.data.get("rejection_notes", "")).strip()
            if not notes:
                return Response({"rejection_notes": ["Rejection notes are required."]}, status=status.HTTP_400_BAD_REQUEST)
            qualification.status = NannyQualification.Status.REJECTED
            qualification.rejection_notes = notes
        else:
            return Response({"detail": "Unknown review action."}, status=status.HTTP_400_BAD_REQUEST)
        qualification.reviewed_by = request.user
        qualification.reviewed_at = timezone.now()
        qualification.save()
        return Response(NannyQualificationSerializer(qualification, context={"request": request}).data)


class MyFavouriteListCreateView(generics.ListCreateAPIView):
    serializer_class = ParentFavouriteSerializer
    permission_classes = [permissions.IsAuthenticated, IsParentUser]

    def get_queryset(self):
        create_role_profile_for_user(self.request.user)
        return self.request.user.parent_profile.favourites.select_related("nanny__user").prefetch_related(
            "nanny__skills", "nanny__languages", "nanny__availability_entries", "nanny__qualifications"
        )

    def perform_create(self, serializer):
        create_role_profile_for_user(self.request.user)
        serializer.save(parent=self.request.user.parent_profile)


class MyFavouriteDetailView(generics.DestroyAPIView):
    serializer_class = ParentFavouriteSerializer
    permission_classes = [permissions.IsAuthenticated, IsParentUser]

    def get_queryset(self):
        return self.request.user.parent_profile.favourites.all()


class PublicNannyListView(generics.ListAPIView):
    serializer_class = NannyPublicSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = self._base_queryset()

        skill_id = self.request.query_params.get("skill")
        language_id = self.request.query_params.get("language")
        availability_status = self.request.query_params.get("availability_status")
        minimum_rating = self.request.query_params.get("minimum_rating")
        maximum_hourly_rate = self.request.query_params.get("maximum_hourly_rate")

        if skill_id:
            queryset = queryset.filter(skills__id=skill_id)
        if language_id:
            queryset = queryset.filter(languages__id=language_id)
        if availability_status:
            queryset = queryset.filter(availability_status=availability_status)
        if minimum_rating:
            queryset = queryset.filter(average_rating__gte=minimum_rating)
        if maximum_hourly_rate:
            queryset = queryset.filter(hourly_rate__lte=maximum_hourly_rate)

        return queryset.distinct()

    @staticmethod
    def _base_queryset():
        return (
            NannyProfile.objects.filter(user__role="nanny", user__is_verified=True)
            .select_related("user")
            .prefetch_related("skills", "languages", "qualifications")
        )


class PublicNannyDetailView(generics.RetrieveAPIView):
    serializer_class = NannyPublicSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return (
            NannyProfile.objects.filter(user__role="nanny", user__is_verified=True)
            .select_related("user")
            .prefetch_related("skills", "languages", "qualifications", Prefetch("availability_entries", queryset=NannyAvailability.objects.all()))
        )


class BioDraftView(APIView):
    """Return an AI-drafted bio suggestion. Nothing is saved."""

    permission_classes = [permissions.IsAuthenticated, IsNannyUser]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai_bio"

    def post(self, request):
        profile = request.user.nanny_profile
        try:
            draft = draft_bio(profile)
        except AIUnavailable as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response({"draft": draft, "ai_generated": True})
