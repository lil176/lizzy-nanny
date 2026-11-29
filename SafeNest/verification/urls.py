from django.urls import path

from .views import (
    AdminApproveSubmissionView,
    AdminRejectSubmissionView,
    AdminSubmissionDetailView,
    AdminSubmissionListView,
    MyVerificationDocumentCreateView,
    MyVerificationDocumentDeleteView,
    MyVerificationView,
    SubmitMyVerificationView,
    VerificationDocumentFileView,
)

app_name = "verification"

urlpatterns = [
    path("me/", MyVerificationView.as_view(), name="me"),
    path("me/documents/", MyVerificationDocumentCreateView.as_view(), name="my-document-create"),
    path("me/documents/<int:pk>/", MyVerificationDocumentDeleteView.as_view(), name="my-document-delete"),
    path("me/submit/", SubmitMyVerificationView.as_view(), name="my-submit"),
    path("documents/<int:pk>/file/", VerificationDocumentFileView.as_view(), name="document-file"),
    path("admin/submissions/", AdminSubmissionListView.as_view(), name="admin-submission-list"),
    path("admin/submissions/<int:pk>/", AdminSubmissionDetailView.as_view(), name="admin-submission-detail"),
    path("admin/submissions/<int:pk>/approve/", AdminApproveSubmissionView.as_view(), name="admin-submission-approve"),
    path("admin/submissions/<int:pk>/reject/", AdminRejectSubmissionView.as_view(), name="admin-submission-reject"),
]

