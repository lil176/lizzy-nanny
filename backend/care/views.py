from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking
from bookings.serializers import BookingSerializer
from profiles.models import create_role_profile_for_user
from profiles.permissions import IsNannyUser, IsParentUser
from safety.services import blocked_user_ids

from .models import CareRequest, NannyPresence, Offer
from .serializers import (
    CareRequestCreateSerializer,
    OfferSerializer,
    OfferSubmitSerializer,
    OpenCareRequestSerializer,
    ParentCareRequestSerializer,
    PresenceSerializer,
)
from .services import (
    SEARCH_RADIUS_KM,
    accept_offer,
    approximate,
    create_request,
    distance_km,
    fresh_presence,
    submit_offer,
    suggested_rate,
    tracking_state,
)


def parent_profile(user):
    create_role_profile_for_user(user)
    return user.parent_profile


def nanny_profile(user):
    create_role_profile_for_user(user)
    return user.nanny_profile


def coordinates(query):
    try:
        lat, lng = float(query["lat"]), float(query["lng"])
    except (KeyError, ValueError):
        raise serializers.ValidationError({"detail": "Provide both lat and lng as numbers."})
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        raise serializers.ValidationError({"detail": "Coordinates are out of range."})
    return lat, lng


class ParentView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsParentUser]

    def serialize(self, requests, many=True):
        items = requests if many else [requests]
        nanny_ids = [offer.nanny_id for item in items for offer in item.offers.all()]
        positions = {
            presence.nanny_id: (approximate(presence.latitude), approximate(presence.longitude))
            for presence in fresh_presence().filter(nanny_id__in=nanny_ids)
        }
        return ParentCareRequestSerializer(requests, many=many, context={"positions": positions}).data


class RequestListCreateView(ParentView):
    def get(self, request):
        requests = parent_profile(request.user).care_requests.prefetch_related(
            "offers__nanny__user", "offers__request"
        )
        return Response(self.serialize(list(requests[:20])))

    def post(self, request):
        serializer = CareRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        care_request = create_request(parent_profile(request.user), **serializer.validated_data)
        return Response(self.serialize(care_request, many=False), status=status.HTTP_201_CREATED)


class RequestCancelView(ParentView):
    def post(self, request, pk):
        updated = CareRequest.objects.filter(
            pk=pk, parent=parent_profile(request.user), status=CareRequest.Status.OPEN
        ).update(status=CareRequest.Status.CANCELLED, updated_at=timezone.now())
        if not updated:
            return Response({"detail": "No open request to cancel."}, status=status.HTTP_404_NOT_FOUND)
        Offer.objects.filter(request_id=pk, status=Offer.Status.PENDING).update(
            status=Offer.Status.DECLINED, updated_at=timezone.now()
        )
        return Response(self.serialize(CareRequest.objects.get(pk=pk), many=False))


class OfferDecisionView(ParentView):
    def post(self, request, pk, action):
        offer = get_object_or_404(Offer, pk=pk, request__parent=parent_profile(request.user))
        if action == "accept":
            booking = accept_offer(offer)
            return Response(
                BookingSerializer(booking, context={"request": request}).data, status=status.HTTP_201_CREATED
            )
        if action != "decline":
            return Response({"detail": "Unknown offer action."}, status=status.HTTP_400_BAD_REQUEST)
        updated = Offer.objects.filter(pk=offer.pk, status=Offer.Status.PENDING).update(
            status=Offer.Status.DECLINED, updated_at=timezone.now()
        )
        if not updated:
            return Response({"detail": "This offer is no longer available."}, status=status.HTTP_400_BAD_REQUEST)
        offer.refresh_from_db()
        return Response(OfferSerializer(offer).data)


class SuggestedRateView(ParentView):
    def get(self, request):
        rate = suggested_rate()
        return Response({"suggested_rate": None if rate is None else f"{rate:.2f}"})


class NearbyNanniesView(ParentView):
    """Online nannies around a point, at approximate positions."""

    def get(self, request):
        origin = coordinates(request.query_params)
        results = []
        visible = fresh_presence().exclude(nanny__user_id__in=blocked_user_ids(request.user))
        for presence in visible.select_related("nanny__user"):
            lat, lng = approximate(presence.latitude), approximate(presence.longitude)
            # Measured from the rounded position, so distances cannot be used to pin a nanny down.
            distance = distance_km(*origin, lat, lng)
            if distance > SEARCH_RADIUS_KM:
                continue
            nanny = presence.nanny
            results.append({
                "nanny": nanny.id,
                "name": f"{nanny.user.first_name} {nanny.user.last_name}".strip(),
                "hourly_rate": str(nanny.hourly_rate),
                "average_rating": str(nanny.average_rating),
                "latitude": lat,
                "longitude": lng,
                "distance_km": round(distance, 1),
            })
        return Response(sorted(results, key=lambda item: item["distance_km"])[:50])


class NannyView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsNannyUser]


class OpenRequestListView(NannyView):
    def get(self, request):
        nanny = nanny_profile(request.user)
        if not request.user.is_verified:
            return Response(
                {"detail": "Complete verification to see care requests."}, status=status.HTTP_403_FORBIDDEN
            )
        presence = fresh_presence().filter(nanny=nanny).first()
        position = (float(presence.latitude), float(presence.longitude)) if presence else None
        requests = (
            CareRequest.objects.filter(status=CareRequest.Status.OPEN, expires_at__gt=timezone.now())
            .exclude(parent__user_id__in=blocked_user_ids(request.user))
            .select_related("parent__user")
            .prefetch_related("offers")
        )
        data = OpenCareRequestSerializer(
            requests, many=True, context={"nanny_id": nanny.id, "my_position": position}
        ).data
        if position:
            data = sorted(
                (item for item in data if item["distance_km"] <= SEARCH_RADIUS_KM),
                key=lambda item: item["distance_km"],
            )
        return Response(data[:50])


class OfferSubmitView(NannyView):
    def post(self, request, pk):
        get_object_or_404(CareRequest, pk=pk)
        serializer = OfferSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        offer = submit_offer(pk, nanny_profile(request.user), **serializer.validated_data)
        return Response(OfferSerializer(offer).data, status=status.HTTP_201_CREATED)


class OfferWithdrawView(NannyView):
    def post(self, request, pk):
        updated = Offer.objects.filter(
            pk=pk, nanny=nanny_profile(request.user), status=Offer.Status.PENDING
        ).update(status=Offer.Status.WITHDRAWN, updated_at=timezone.now())
        if not updated:
            return Response({"detail": "No pending offer to withdraw."}, status=status.HTTP_404_NOT_FOUND)
        return Response(OfferSerializer(Offer.objects.get(pk=pk)).data)


class PresenceView(NannyView):
    def get(self, request):
        presence, _ = NannyPresence.objects.get_or_create(nanny=nanny_profile(request.user))
        return Response(PresenceSerializer(presence).data)

    def put(self, request):
        presence, _ = NannyPresence.objects.get_or_create(nanny=nanny_profile(request.user))
        serializer = PresenceSerializer(presence, data=request.data)
        serializer.is_valid(raise_exception=True)
        online = serializer.validated_data["is_online"]
        lat = serializer.validated_data.get("latitude")
        lng = serializer.validated_data.get("longitude")
        if online and (lat is None or lng is None):
            raise serializers.ValidationError({"detail": "A position is required to go online."})
        # Going offline erases the stored position.
        serializer.save(latitude=lat if online else None, longitude=lng if online else None)
        return Response(serializer.data)


class TrackingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        booking = get_object_or_404(Booking.objects.select_related("parent__user", "nanny__user"), pk=pk)
        if request.user.id not in {booking.parent.user_id, booking.nanny.user_id}:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        allowed, reason = tracking_state(booking)
        # The care address comes from the request, falling back to the parent's profile.
        source = getattr(booking, "care_request", None) or booking.parent
        destination = None
        if allowed and source.latitude is not None and source.longitude is not None:
            destination = {"latitude": float(source.latitude), "longitude": float(source.longitude)}
        position = None
        if allowed:
            presence = fresh_presence().filter(nanny=booking.nanny).first()
            if presence:
                position = {
                    "latitude": float(presence.latitude),
                    "longitude": float(presence.longitude),
                    "updated_at": presence.updated_at,
                }
        nanny = booking.nanny.user
        return Response({
            "booking": booking.id,
            "status": booking.status,
            "nanny_name": f"{nanny.first_name} {nanny.last_name}".strip(),
            "can_track": allowed,
            "reason": reason,
            "nanny": position,
            "destination": destination,
        })
