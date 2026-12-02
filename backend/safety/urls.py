from django.urls import path

from . import views

app_name = "safety"

urlpatterns = [
    path("bookings/<int:pk>/pin/", views.ArrivalPinView.as_view(), name="pin"),
    path("bookings/<int:pk>/checkout/", views.CheckoutView.as_view(), name="checkout"),
    path("bookings/<int:pk>/sos/", views.SOSView.as_view(), name="sos"),
    path("bookings/<int:pk>/report/", views.ReportCreateView.as_view(), name="report"),
    path("reports/", views.MyReportListView.as_view(), name="my-reports"),
    path("blocks/", views.MyBlockListView.as_view(), name="my-blocks"),
    path("blocks/<int:pk>/", views.MyBlockDeleteView.as_view(), name="block-delete"),
    path("admin/alerts/", views.AdminAlertListView.as_view(), name="admin-alerts"),
    path("admin/alerts/<int:pk>/resolve/", views.AdminAlertResolveView.as_view(), name="admin-alert-resolve"),
    path("admin/reports/", views.AdminReportListView.as_view(), name="admin-reports"),
    path("admin/reports/<int:pk>/<str:action>/", views.AdminReportActionView.as_view(), name="admin-report-action"),
]
