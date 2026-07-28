from django.contrib import admin

from .models import Language, NannyAvailability, NannyProfile, NannyQualification, ParentFavourite, ParentProfile, Skill


@admin.register(ParentProfile)
class ParentProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "emergency_contact_name", "emergency_contact_phone", "created_at", "updated_at")
    search_fields = ("user__email", "user__first_name", "user__last_name", "address", "emergency_contact_name")
    readonly_fields = ("created_at", "updated_at")


@admin.register(NannyProfile)
class NannyProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "availability_status",
        "experience_years",
        "hourly_rate",
        "average_rating",
        "total_reviews",
        "created_at",
    )
    list_filter = ("availability_status", "user__is_verified", "skills", "languages")
    search_fields = ("user__email", "user__first_name", "user__last_name", "bio")
    readonly_fields = ("average_rating", "total_reviews", "created_at", "updated_at")
    filter_horizontal = ("skills", "languages")


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "created_at")
    search_fields = ("name",)
    readonly_fields = ("created_at",)


@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ("name", "created_at")
    search_fields = ("name",)
    readonly_fields = ("created_at",)


@admin.register(NannyAvailability)
class NannyAvailabilityAdmin(admin.ModelAdmin):
    list_display = ("nanny", "day_of_week", "start_time", "end_time", "is_available", "updated_at")
    list_filter = ("day_of_week", "is_available")
    search_fields = ("nanny__user__email", "nanny__user__first_name", "nanny__user__last_name")
    readonly_fields = ("created_at", "updated_at")


admin.site.register(NannyQualification)
admin.site.register(ParentFavourite)
