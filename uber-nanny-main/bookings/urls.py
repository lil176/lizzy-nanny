from django.urls import path

from .views import (
    AcceptBookingView,
    BookingDetailView,
    BookingListCreateView,
    CancelBookingView,
    CompleteBookingView,
    RejectBookingView,
    StartBookingView,
    BookingReviewCreateView,
    PublicReviewListView,
    AdminReviewListView,
    AdminReviewActionView,
    SimulatePaymentView,
    PaymentListView,
    AdminPaymentActionView,
    ConversationListView,
    BookingMessageListCreateView,
)

app_name = "bookings"

urlpatterns = [
    path("", BookingListCreateView.as_view(), name="booking-list"),
    path("<int:pk>/", BookingDetailView.as_view(), name="booking-detail"),
    path("<int:pk>/accept/", AcceptBookingView.as_view(), name="booking-accept"),
    path("<int:pk>/reject/", RejectBookingView.as_view(), name="booking-reject"),
    path("<int:pk>/cancel/", CancelBookingView.as_view(), name="booking-cancel"),
    path("<int:pk>/start/", StartBookingView.as_view(), name="booking-start"),
    path("<int:pk>/complete/", CompleteBookingView.as_view(), name="booking-complete"),
    path("<int:pk>/review/", BookingReviewCreateView.as_view(), name="booking-review"),
    path("reviews/", PublicReviewListView.as_view(), name="review-list"),
    path("admin/reviews/", AdminReviewListView.as_view(), name="admin-review-list"),
    path("admin/reviews/<int:pk>/<str:action>/", AdminReviewActionView.as_view(), name="admin-review-action"),
    path("<int:pk>/payments/simulate/", SimulatePaymentView.as_view(), name="simulate-payment"),
    path("payments/", PaymentListView.as_view(), name="payment-list"),
    path("admin/payments/<int:pk>/<str:action>/", AdminPaymentActionView.as_view(), name="admin-payment-action"),
    path("conversations/", ConversationListView.as_view(), name="conversation-list"),
    path("<int:pk>/messages/", BookingMessageListCreateView.as_view(), name="booking-message-list"),
]
