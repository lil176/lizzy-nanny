from django.urls import path

from .views import (
    BioDraftView,
    CurrentProfileView,
    MyAvailabilityDetailView,
    MyAvailabilityListCreateView,
    PublicNannyDetailView,
    PublicNannyListView,
    SkillListView,
    LanguageListView,
    MyQualificationListCreateView,
    MyQualificationDetailView,
    AdminQualificationListView,
    AdminQualificationActionView,
    MyFavouriteListCreateView,
    MyFavouriteDetailView,
)

app_name = "profiles"

urlpatterns = [
    path("me/", CurrentProfileView.as_view(), name="me"),
    path("me/bio-draft/", BioDraftView.as_view(), name="bio-draft"),
    path("me/availability/", MyAvailabilityListCreateView.as_view(), name="my-availability"),
    path("me/availability/<int:pk>/", MyAvailabilityDetailView.as_view(), name="my-availability-detail"),
    path("me/qualifications/", MyQualificationListCreateView.as_view(), name="my-qualifications"),
    path("me/qualifications/<int:pk>/", MyQualificationDetailView.as_view(), name="my-qualification-detail"),
    path("me/favourites/", MyFavouriteListCreateView.as_view(), name="my-favourites"),
    path("me/favourites/<int:pk>/", MyFavouriteDetailView.as_view(), name="my-favourite-detail"),
    path("admin/qualifications/", AdminQualificationListView.as_view(), name="admin-qualifications"),
    path("admin/qualifications/<int:pk>/<str:action>/", AdminQualificationActionView.as_view(), name="admin-qualification-action"),
    path("nannies/", PublicNannyListView.as_view(), name="nanny-list"),
    path("nannies/<int:pk>/", PublicNannyDetailView.as_view(), name="nanny-detail"),
    path("skills/", SkillListView.as_view(), name="skill-list"),
    path("languages/", LanguageListView.as_view(), name="language-list"),
]
