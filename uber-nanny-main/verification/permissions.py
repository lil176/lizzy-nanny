from rest_framework import permissions


class IsNanny(permissions.BasePermission):
    message = "Only nanny users can access this endpoint."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == request.user.Role.NANNY)


class IsStaffReviewer(permissions.BasePermission):
    message = "Only staff users can review verification submissions."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class CanAccessVerificationDocument(permissions.BasePermission):
    message = "You do not have access to this verification document."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff:
            return True
        return obj.verification.nanny.user_id == request.user.id

