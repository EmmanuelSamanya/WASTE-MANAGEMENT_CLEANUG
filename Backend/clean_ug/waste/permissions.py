from rest_framework import permissions
from userAuthent.models import Profile
from .models import Feedback


class IsResidentOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            profile = Profile.objects.get(user=request.user)
            return profile.role in ['RESIDENT', 'STAFF', 'ADMIN']
        except Profile.DoesNotExist:
            return False

    def has_object_permission(self, request, view, obj):
        try:
            profile = Profile.objects.get(user=request.user)
            if profile.role == 'STAFF' or profile.role == 'ADMIN':
                return True
            if isinstance(obj, Feedback):
                return obj.user == request.user and obj.report.user == request.user and profile.role == 'RESIDENT'
            # For Report, check user ownership
            return obj.user == request.user and profile.role == 'RESIDENT'
        except Profile.DoesNotExist:
            return False

class IsDriverOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        try:
            profile = Profile.objects.get(user=request.user)
            return profile.role in ['DRIVER', 'STAFF', 'ADMIN']
        except Profile.DoesNotExist:
            return False

    def has_object_permission(self, request, view, obj):
        try:
            profile = Profile.objects.get(user=request.user)
            return profile.role in ['DRIVER', 'STAFF', 'ADMIN']
        except Profile.DoesNotExist:
            return False
        

