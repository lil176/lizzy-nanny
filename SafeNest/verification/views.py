from django.db.models import Case, Count, IntegerField, Value, When
from django.http import FileResponse
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from profiles.models import create_role_profile_for_user

from .models import NannyVerification, VerificationDocument
from .permissions import CanAccessVerificationDocument, IsNanny, IsStaffReviewer
from .serializers import (
    AdminVerificationDetailSerializer,
    AdminVerificationListSerializer,
    ApprovalActionSerializer,
    NannyVerificationSerializer,
    NannyVerificationUpdateSerializer,
    RejectionActionSerializer,
    VerificationDocumentMetadataSerializer,
    VerificationDocumentUploadSerializer,
)
from .services import (
    approve_verification,
    assert_can_edit_verification,
    get_or_create_nanny_verification,
    reject_verification,
    submit_verification,
)


class MyVerificationView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsNanny]

    def get(self, request):
        verification = get_or_create_nanny_verification(self._nanny_profile(request.user))
        return Response(NannyVerificationSerializer(verification, context={"request": request}).data)

    def post(self, request):
        verification = get_or_create_nanny_verification(self._nanny_profile(request.user))
        return Response(NannyVerificationSerializer(verification, context={"request": request}).data, status=status.HTTP_200_OK)

    def patch(self, request):
        verification = get_or_create_nanny_verification(self._nanny_profile(request.user))
        serializer = NannyVerificationUpdateSerializer(verification, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(NannyVerificationSerializer(verification, context={"request": request}).data)

    @staticmethod
    def _nanny_profile(user):
        create_role_profile_for_user(user)
        return user.nanny_profile


class MyVerificationDocumentCreateView(generics.CreateAPIView):
    serializer_class = VerificationDocumentUploadSerializer
    permission_classes = [permissions.IsAuthenticated, IsNanny]

    def create(self, request, *args, **kwargs):
        verification = get_or_create_nanny_verification(request.user.nanny_profile)
        serializer = self.get_serializer(data=request.data, context={"request": request, "verification": verification})
        serializer.is_valid(raise_exception=True)

        document_type = serializer.validated_data["document_type"]
        file_obj = serializer.validated_data["file"]
        existing = verification.documents.filter(document_type=document_type).first()
        if existing:
            if existing.file:
                existing.file.delete(save=False)
            existing.file = file_obj
            existing.save()
            document = existing
            response_status = status.HTTP_200_OK
        else:
            document = VerificationDocument.objects.create(verification=verification, document_type=document_type, file=file_obj)
            response_status = status.HTTP_201_CREATED

        return Response(VerificationDocumentMetadataSerializer(document, context={"request": request}).data, status=response_status)


class MyVerificationDocumentDeleteView(generics.DestroyAPIView):
    serializer_class = VerificationDocumentMetadataSerializer
    permission_classes = [permissions.IsAuthenticated, IsNanny]

    def get_queryset(self):
        create_role_profile_for_user(self.request.user)
        verification = get_or_create_nanny_verification(self.request.user.nanny_profile)
        return verification.documents.all()

    def perform_destroy(self, instance):
        assert_can_edit_verification(instance.verification)
        if instance.file:
            instance.file.delete(save=False)
        instance.delete()


class SubmitMyVerificationView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsNanny]

    def post(self, request):
        create_role_profile_for_user(request.user)
        verification = get_or_create_nanny_verification(request.user.nanny_profile)
        verification = submit_verification(verification)
        return Response(NannyVerificationSerializer(verification, context={"request": request}).data)


class VerificationDocumentFileView(APIView):
    permission_classes = [permissions.IsAuthenticated, CanAccessVerificationDocument]

    def get(self, request, pk):
        document = generics.get_object_or_404(
            VerificationDocument.objects.select_related("verification__nanny__user"),
            pk=pk,
        )
        self.check_object_permissions(request, document)
        return FileResponse(document.file.open("rb"), content_type=getattr(document.file.file, "content_type", None) or "application/octet-stream")


class AdminSubmissionListView(generics.ListAPIView):
    serializer_class = AdminVerificationListSerializer
    permission_classes = [permissions.IsAuthenticated, IsStaffReviewer]

    def get_queryset(self):
        queryset = (
            NannyVerification.objects.select_related("nanny__user", "reviewed_by")
            .annotate(document_count=Count("documents"))
            .annotate(
                pending_order=Case(
                    When(status=NannyVerification.Status.PENDING, then=Value(0)),
                    default=Value(1),
                    output_field=IntegerField(),
                )
            )
            .order_by("pending_order", "-submitted_at", "-created_at")
        )

        status_filter = self.request.query_params.get("status")
        nanny_email = self.request.query_params.get("nanny_email")
        submitted_after = self.request.query_params.get("submitted_after")
        submitted_before = self.request.query_params.get("submitted_before")

        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if nanny_email:
            queryset = queryset.filter(nanny__user__email__icontains=nanny_email)
        if submitted_after:
            queryset = queryset.filter(submitted_at__date__gte=submitted_after)
        if submitted_before:
            queryset = queryset.filter(submitted_at__date__lte=submitted_before)
        return queryset


class AdminSubmissionDetailView(generics.RetrieveAPIView):
    serializer_class = AdminVerificationDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsStaffReviewer]

    def get_queryset(self):
        return NannyVerification.objects.select_related("nanny__user", "reviewed_by").prefetch_related("documents")


class AdminApproveSubmissionView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsStaffReviewer]

    def post(self, request, pk):
        serializer = ApprovalActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        verification = generics.get_object_or_404(NannyVerification.objects.select_related("nanny__user"), pk=pk)
        verification = approve_verification(verification, request.user)
        return Response(AdminVerificationDetailSerializer(verification, context={"request": request}).data)


class AdminRejectSubmissionView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsStaffReviewer]

    def post(self, request, pk):
        serializer = RejectionActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        verification = generics.get_object_or_404(NannyVerification.objects.select_related("nanny__user"), pk=pk)
        verification = reject_verification(verification, request.user, serializer.validated_data["rejection_notes"])
        return Response(AdminVerificationDetailSerializer(verification, context={"request": request}).data)

