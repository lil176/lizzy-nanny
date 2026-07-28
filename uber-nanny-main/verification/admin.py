from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html

from .models import NannyVerification, VerificationDocument


class VerificationDocumentInline(admin.TabularInline):
    model = VerificationDocument
    extra = 0
    readonly_fields = ("uploaded_at", "updated_at", "protected_file_link")
    fields = ("document_type", "protected_file_link", "uploaded_at", "updated_at")

    def protected_file_link(self, obj):
        if not obj.pk:
            return "-"
        url = reverse("verification:document-file", kwargs={"pk": obj.pk})
        return format_html('<a href="{}">Open protected file</a>', url)

    protected_file_link.short_description = "Protected file"


@admin.register(NannyVerification)
class NannyVerificationAdmin(admin.ModelAdmin):
    list_display = ("nanny_email", "status", "submitted_at", "reviewed_at", "reviewed_by")
    list_filter = ("status", "submitted_at", "reviewed_at", "created_at")
    search_fields = ("nanny__user__email", "nanny__user__first_name", "nanny__user__last_name", "rejection_notes")
    readonly_fields = ("submitted_at", "reviewed_at", "created_at", "updated_at")
    inlines = (VerificationDocumentInline,)

    def nanny_email(self, obj):
        return obj.nanny.user.email

    nanny_email.short_description = "Nanny email"


@admin.register(VerificationDocument)
class VerificationDocumentAdmin(admin.ModelAdmin):
    list_display = ("verification", "document_type", "uploaded_at", "updated_at", "protected_file_link")
    list_filter = ("document_type", "uploaded_at", "updated_at")
    search_fields = ("verification__nanny__user__email",)
    readonly_fields = ("uploaded_at", "updated_at", "protected_file_link")
    fields = ("verification", "document_type", "file", "protected_file_link", "uploaded_at", "updated_at")

    def protected_file_link(self, obj):
        if not obj.pk:
            return "-"
        url = reverse("verification:document-file", kwargs={"pk": obj.pk})
        return format_html('<a href="{}">Open protected file</a>', url)

    protected_file_link.short_description = "Protected file"

