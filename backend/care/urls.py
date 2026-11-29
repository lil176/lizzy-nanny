from django.urls import path

from . import views

app_name = "care"

urlpatterns = [
    path("requests/", views.RequestListCreateView.as_view(), name="request-list"),
    path("requests/open/", views.OpenRequestListView.as_view(), name="open-requests"),
    path("requests/<int:pk>/cancel/", views.RequestCancelView.as_view(), name="request-cancel"),
    path("requests/<int:pk>/offers/", views.OfferSubmitView.as_view(), name="offer-submit"),
    path("offers/<int:pk>/withdraw/", views.OfferWithdrawView.as_view(), name="offer-withdraw"),
    path("offers/<int:pk>/<str:action>/", views.OfferDecisionView.as_view(), name="offer-decision"),
    path("suggested-rate/", views.SuggestedRateView.as_view(), name="suggested-rate"),
    path("nannies/nearby/", views.NearbyNanniesView.as_view(), name="nearby-nannies"),
    path("presence/", views.PresenceView.as_view(), name="presence"),
    path("bookings/<int:pk>/tracking/", views.TrackingView.as_view(), name="tracking"),
]
