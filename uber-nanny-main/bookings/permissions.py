from rest_framework import permissions


class IsParent(permissions.BasePermission):
    message = "Only parent users can create bookings."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == request.user.Role.PARENT)


class IsAssignedNanny(permissions.BasePermission):
    message = "Only the assigned nanny can perform this action."

    def has_object_permission(self, request, view, obj):
        return bool(request.user and request.user.is_authenticated and obj.nanny.user_id == request.user.id)


class IsBookingParticipant(permissions.BasePermission):
    message = "Only booking participants can access this booking."

    def has_object_permission(self, request, view, obj):
        return bool(
            request.user
            and request.user.is_authenticated
            and (obj.parent.user_id == request.user.id or obj.nanny.user_id == request.user.id)
        )


class IsStaffOrBookingParticipant(permissions.BasePermission):
    message = "Only staff or booking participants can access this booking."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff:
            return True
        return obj.parent.user_id == request.user.id or obj.nanny.user_id == request.user.id

