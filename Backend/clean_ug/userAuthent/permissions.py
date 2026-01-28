from rest_framework import permissions
from .models import Profile

class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method == "GET":
            return True
        if not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        try:
            profile = Profile.objects.get(user=request.user)
            return profile.role == 'ADMIN'
        except Profile.DoesNotExist:
            return False