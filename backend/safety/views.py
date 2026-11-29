from django.db.models import F
from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking

from .models import Block, Report, SOSAlert
from .serializers import (
    AdminReportSerializer,
    AdminSOSSerializer,
    BlockSerializer,
    MyReportSerializer,
    ReportCreateSerializer,
    ResolutionSerializer,
    SOSCreateSerializer,
)
from .services import check_record, confirm_checkout, file_report, other_participant, raise_sos


class ParticipantView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_booking(self, request, pk, parent_only=False):
        """Outsiders get the same 404 as a missing booking."""
        booking = get_object_or_404(Booking.objects.select_related("parent__user", "nanny__user"), pk=pk)
        allowed = {booking.parent.user_id}
        if not parent_only:
            allowed.add(booking.nanny.user_id)
        if request.user.id not in allowed:
            raise Http404
        return booking


class ArrivalPinView(ParticipantView):
    def get(self, request, pk):
        booking = self.get_booking(request, pk, parent_only=True)
        if booking.status != Booking.Status.ACCEPTED:
            return Response(
                {"detail": "A PIN is shown only for an accepted booking."}, status=status.HTTP_400_BAD_REQUEST
            )
        return Response({"pin": check_record(booking).pin})


class CheckoutView(ParticipantView):
    def post(self, request, pk):
        record = confirm_checkout(self.get_booking(request, pk, parent_only=True))
        return Response({"checkout_confirmed_at": record.checkout_confirmed_at})


class SOSView(ParticipantView):
    def post(self, request, pk):
        booking = self.get_booking(request, pk)
        serializer = SOSCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        alert = raise_sos(booking, request.user, **serializer.validated_data)
        other = other_participant(booking, request.user)
        return Response(
            {
                "id": alert.id,
                "other_name": f"{other.first_name} {other.last_name}".strip(),
                "other_phone": other.phone_number,
                "emergency_contact_name": booking.parent.emergency_contact_name,
                "emergency_contact_phone": booking.parent.emergency_contact_phone,
            },
            status=status.HTTP_201_CREATED,
        )


class ReportCreateView(ParticipantView):
    def post(self, request, pk):
        booking = self.get_booking(request, pk)
        serializer = ReportCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = file_report(booking, request.user, **serializer.validated_data)
        return Response(MyReportSerializer(report).data, status=status.HTTP_201_CREATED)


class MyReportListView(generics.ListAPIView):
    serializer_class = MyReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Report.objects.filter(reporter=self.request.user).select_related("reported")


class MyBlockListView(generics.ListAPIView):
    serializer_class = BlockSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Block.objects.filter(blocker=self.request.user).select_related("blocked")


class MyBlockDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Block.objects.filter(blocker=self.request.user)


class AdminAlertListView(generics.ListAPIView):
    serializer_class = AdminSOSSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        # Open alerts come first, newest first.
        return SOSAlert.objects.select_related(
            "raised_by", "booking__parent__user", "booking__nanny__user"
        ).order_by(F("resolved_at").desc(nulls_first=True), "-created_at")[:50]


class AdminAlertResolveView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        serializer = ResolutionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = SOSAlert.objects.filter(pk=pk, resolved_at__isnull=True).update(
            resolved_at=timezone.now(),
            resolved_by=request.user,
            resolution_notes=serializer.validated_data["notes"],
        )
        if not updated:
            return Response({"detail": "No open alert to resolve."}, status=status.HTTP_404_NOT_FOUND)
        return Response(AdminSOSSerializer(SOSAlert.objects.get(pk=pk)).data)


class AdminReportListView(generics.ListAPIView):
    serializer_class = AdminReportSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return Report.objects.select_related("reporter", "reported").order_by(
            F("resolved_at").desc(nulls_first=True), "-created_at"
        )[:100]


class AdminReportActionView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk, action):
        outcomes = {"resolve": Report.Status.RESOLVED, "dismiss": Report.Status.DISMISSED}
        if action not in outcomes:
            return Response({"detail": "Unknown report action."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ResolutionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = Report.objects.filter(pk=pk, status=Report.Status.OPEN).update(
            status=outcomes[action],
            admin_notes=serializer.validated_data["notes"],
            resolved_at=timezone.now(),
            resolved_by=request.user,
        )
        if not updated:
            return Response({"detail": "No open report to update."}, status=status.HTTP_404_NOT_FOUND)
        return Response(AdminReportSerializer(Report.objects.get(pk=pk)).data)
