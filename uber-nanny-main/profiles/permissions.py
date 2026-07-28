from rest_framework import permissions


class IsNannyUser(permissions.BasePermission):
    message = "Only nanny users can perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == request.user.Role.NANNY
        )


class IsOwnerProfile(permissions.BasePermission):
    message = "You may only access your own profile."

    def has_object_permission(self, request, view, obj):
        return getattr(obj, "user_id", None) == request.user.id


class IsParentUser(permissions.BasePermission):
    message = "Only parent users can perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == request.user.Role.PARENT
        )
