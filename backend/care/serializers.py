from rest_framework import serializers

from .models import CareRequest, NannyPresence, Offer
from .services import approximate, distance_km


class CareRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CareRequest
        fields = (
            "booking_date", "start_time", "end_time", "area", "latitude", "longitude",
            "children_count", "notes", "offered_rate",
        )

    def validate(self, attrs):
        if attrs["start_time"] == attrs["end_time"]:
            raise serializers.ValidationError({"end_time": "End time must differ from start time."})
        return attrs


class OfferSerializer(serializers.ModelSerializer):
    nanny_name = serializers.SerializerMethodField()
    average_rating = serializers.DecimalField(
        source="nanny.average_rating", max_digits=3, decimal_places=2, read_only=True
    )
    total_reviews = serializers.IntegerField(source="nanny.total_reviews", read_only=True)
    experience_years = serializers.IntegerField(source="nanny.experience_years", read_only=True)
    distance_km = serializers.SerializerMethodField()

    def get_nanny_name(self, obj):
        return f"{obj.nanny.user.first_name} {obj.nanny.user.last_name}".strip()

    def get_distance_km(self, obj):
        """Distance from the care address to the nanny's approximate position, if they are online."""
        position = self.context.get("positions", {}).get(obj.nanny_id)
        if position is None:
            return None
        return round(distance_km(obj.request.latitude, obj.request.longitude, *position), 1)

    class Meta:
        model = Offer
        fields = (
            "id", "request", "nanny", "nanny_name", "rate", "message", "status", "submissions",
            "average_rating", "total_reviews", "experience_years", "distance_km", "created_at",
        )
        read_only_fields = fields


class ParentCareRequestSerializer(serializers.ModelSerializer):
    """The owner's view: exact location and every live offer."""

    status = serializers.SerializerMethodField()
    offers = serializers.SerializerMethodField()

    def get_status(self, obj):
        if obj.status == CareRequest.Status.OPEN and not obj.is_open:
            return "expired"
        return obj.status

    def get_offers(self, obj):
        offers = [offer for offer in obj.offers.all() if offer.status != Offer.Status.WITHDRAWN]
        return OfferSerializer(offers, many=True, context=self.context).data

    class Meta:
        model = CareRequest
        fields = (
            "id", "booking_date", "start_time", "end_time", "area", "latitude", "longitude",
            "children_count", "notes", "offered_rate", "status", "expires_at", "booking", "offers", "created_at",
        )
        read_only_fields = fields


class OpenCareRequestSerializer(serializers.ModelSerializer):
    """A nanny's view: first name, coarse area and approximate position only."""

    parent_first_name = serializers.CharField(source="parent.user.first_name", read_only=True)
    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()
    distance_km = serializers.SerializerMethodField()
    my_offer = serializers.SerializerMethodField()

    def get_latitude(self, obj):
        return approximate(obj.latitude)

    def get_longitude(self, obj):
        return approximate(obj.longitude)

    def get_distance_km(self, obj):
        position = self.context.get("my_position")
        if position is None:
            return None
        return round(distance_km(*position, approximate(obj.latitude), approximate(obj.longitude)), 1)

    def get_my_offer(self, obj):
        nanny_id = self.context["nanny_id"]
        offer = next((item for item in obj.offers.all() if item.nanny_id == nanny_id), None)
        if offer is None:
            return None
        return {"id": offer.id, "rate": str(offer.rate), "status": offer.status, "submissions": offer.submissions}

    class Meta:
        model = CareRequest
        fields = (
            "id", "parent_first_name", "booking_date", "start_time", "end_time", "area", "latitude", "longitude",
            "children_count", "notes", "offered_rate", "expires_at", "distance_km", "my_offer",
        )
        read_only_fields = fields


class OfferSubmitSerializer(serializers.Serializer):
    rate = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=1, max_value=1000)
    message = serializers.CharField(required=False, allow_blank=True, max_length=300)


class PresenceSerializer(serializers.ModelSerializer):
    is_online = serializers.BooleanField(required=True)

    class Meta:
        model = NannyPresence
        fields = ("is_online", "latitude", "longitude", "updated_at")
        read_only_fields = ("updated_at",)
