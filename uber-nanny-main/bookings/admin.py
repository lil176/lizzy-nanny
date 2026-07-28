from django.contrib import admin

from .models import Booking, BookingMessage, Payment, Review


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "parent_email", "nanny_email", "booking_date", "start_time", "end_time", "status", "estimated_total")
    list_filter = ("status", "booking_date", "created_at")
    search_fields = ("parent__user__email", "nanny__user__email", "parent_notes", "nanny_response_notes")
    readonly_fields = (
        "status",
        "hourly_rate",
        "estimated_hours",
        "estimated_total",
        "accepted_at",
        "rejected_at",
        "cancelled_at",
        "started_at",
        "completed_at",
        "created_at",
        "updated_at",
    )

    def parent_email(self, obj):
        return obj.parent.user.email

    def nanny_email(self, obj):
        return obj.nanny.user.email

    parent_email.short_description = "Parent email"
    nanny_email.short_description = "Nanny email"


admin.site.register(Review)
admin.site.register(Payment)
admin.site.register(BookingMessage)
