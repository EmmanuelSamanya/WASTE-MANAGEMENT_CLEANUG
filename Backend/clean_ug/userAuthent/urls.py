
from rest_framework import routers, serializers, viewsets
from django.urls import path, include
from .views import UserViewSet, AppSettingsViewSet, register, login, profile, updateUserRole
router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'settings', AppSettingsViewSet)

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)

# Wire up our API using automatic URL routing.
# Additionally, we include login URLs for the browsable API.
urlpatterns = [
    path('', include(router.urls)),
    # path('api-auth/', UserViewSet.as_view('user_auth_views'))
    path('register/', register, name='register'),
    path('login/', login, name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('profile/', profile, name='profile'),
    path('update-user-role/', updateUserRole, name='user_role_update'),
]