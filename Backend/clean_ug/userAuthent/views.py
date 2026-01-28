
from django.contrib.auth.models import User
from rest_framework import viewsets, status, generics, permissions
from .serializers import UserSerializer
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import UserRegistrationSerializer, UserLoginSerializer
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import ProfileSerializer, AdminProfileUpdateSerializer, AppSettingsSerializer
from .models import Profile, AppSettings
from .permissions import IsAdminOrReadOnly

# Create your views here.

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_queryset(self):
        role = self.request.query_params.get('role')
        if role is not None:
            return User.objects.filter(profile__role=role)
        return User.objects.all()

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()

        profileSerializer = ProfileSerializer(data=request.data)
        if(profileSerializer.is_valid()):
            profile = profileSerializer.save(user=user)

        print(profile)
        refresh = RefreshToken.for_user(user)
        user = {
            "email": user.email,
            "user_id": user.pk,
            "username": user.username,
            "role": profile.role,
            "full_name": profile.full_name,
            "phone": profile.phone
        }
        return Response({
            'user': user,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):

    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        profile = Profile.objects.get(user=user)
        refresh = RefreshToken.for_user(user)
        user = {
            "email": user.email,
            "is_superuser": user.is_superuser,
            "user_id": user.pk,
            "username": user.username,
            "role": profile.role or None,
            "full_name": profile.full_name,
            "phone": profile.phone,
            "profile_id": profile.pk
        }
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': user
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    if request.method == 'GET':
        id = request.GET.get('id')
        if(not id):
            user = request.user
        else:
            user = User.objects.get(pk=id)

        try:
            profile = Profile.objects.get(user=user)
            serializer = ProfileSerializer(profile)
            return Response(serializer.data)
        except Profile.DoesNotExist:
            return Response({"detail": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)
    
    elif request.method == 'PUT':
        try:
            profile = Profile.objects.get(user=request.user)
            serializer = ProfileSerializer(profile, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Profile.DoesNotExist:
            return Response({"detail": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)

@api_view(['PUT'])
@permission_classes([IsAdminOrReadOnly])
def updateUserRole(req):
    try:
        profile_id = req.query_params.get('profile_id')
        profile = Profile.objects.get(pk=profile_id)
        serializer = AdminProfileUpdateSerializer(profile, data=req.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Profile.DoesNotExist:
        return Response({"detail": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)

class AppSettingsViewSet(viewsets.ModelViewSet):
    queryset = AppSettings.objects.all()
    serializer_class = AppSettingsSerializer
    permission_classes =[IsAdminOrReadOnly]



