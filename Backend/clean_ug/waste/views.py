# backend/waste/views.py
from rest_framework import viewsets, permissions, status
from .models import PickupRequest, Report, Feedback, Assignment, AssignmentReport
from .serializers import PickupRequestSerializer, ReportSerializer, FeedbackSerializer, AssignmentSerializer, AssignmentReportSerializer, AssignmentReadSerializer
from userAuthent.models import Profile
from .permissions import IsResidentOrAdmin, IsDriverOrReadOnly
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Case, When

class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # allow if owner or staff (admin)
        owner = getattr(obj, 'requester', None) or getattr(obj, 'reporter', None)
        if owner and owner == request.user:
            return True
        return request.user.is_staff


class PickupRequestViewSet(viewsets.ModelViewSet):
    queryset = PickupRequest.objects.all().order_by('-created_at')
    serializer_class = PickupRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return self.queryset
        return self.queryset.filter(requester=user)

class ReportViewSet(viewsets.ModelViewSet):
    serializer_class = ReportSerializer
    permission_classes = [IsResidentOrAdmin]

    def get_queryset(self):
        try:
            profile = Profile.objects.get(user=self.request.user)
            
            # Define the custom order for status
            custom_order = Case(
                When(status='PENDING', then=1),
                When(status='IN PROGRESS', then=2),
                When(status='RESOLVED', then=3),
                default=4
            )
            
            if profile.role in ['STAFF', 'ADMIN']:
                return Report.objects.all().order_by(custom_order, 'created_at')
            return Report.objects.filter(user=self.request.user).order_by(custom_order, 'created_at')
        except Profile.DoesNotExist:
            return Report.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

@api_view(['GET', 'POST'])
@permission_classes([IsResidentOrAdmin])
def feedback(request):
    if request.method == 'GET':
        try:
            profile = Profile.objects.get(user=request.user)
            report_id = request.query_params.get('report_id')
            if not report_id:
                return Response({"detail": "report id is required"}, status=status.HTTP_400_BAD_REQUEST)
            try:
                report = Report.objects.get(id=report_id)
            except Report.DoesNotExist:
                return Response({"detail": "Report not found"}, status=status.HTTP_404_NOT_FOUND)
            
            if profile.role != 'STAFF' and report.user != request.user:
                return Response({"detail": "You can only view feedback for your own reports"}, status=status.HTTP_403_FORBIDDEN)
            
            feedback = Feedback.objects.filter(report=report)
            serializer = FeedbackSerializer(feedback, many=True)
            return Response(serializer.data)
        except Profile.DoesNotExist:
            return Response({"detail": "Profile not found"}, status=status.HTTP_403_FORBIDDEN)

    elif request.method == 'POST':
        serializer = FeedbackSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class AssignmentViewSet(viewsets.ModelViewSet):
    # serializer_class = AssignmentSerializer
    permission_classes = [IsDriverOrReadOnly]

    def get_serializer(self, *args, **kwargs):
        if self.request.method == 'GET':
            return AssignmentReadSerializer(*args, **kwargs)
        return AssignmentSerializer(*args, **kwargs)

    def get_queryset(self):
        try:
            profile = Profile.objects.get(user=self.request.user)
            if profile.role == 'STAFF' or profile.role == "ADMIN":
                return Assignment.objects.all()  # Admins see all Assignments
            return Assignment.objects.filter(driver=profile)  # Drivers see only their own Assignments
        except Profile.DoesNotExist:
            return Assignment.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AssignmentReportViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentReportSerializer
    permission_classes = [IsDriverOrReadOnly]

    def get_queryset(self):
        try:
            profile = Profile.objects.get(user=self.request.user)
            report_id = self.request.query_params.get('report_id')
            report = Report.objects.filter(pk=report_id).first()
            if profile.role in ['STAFF', 'ADMIN']:
                if report is not None:
                    return AssignmentReport.objects.filter(assignment__report = report)
                return AssignmentReport.objects.all()  # Admins see all reports
            
            if report is not None:
                    return AssignmentReport.objects.filter(assignment__report = report, assignment__driver=profile)
            return AssignmentReport.objects.none()  # Residents see only their own reports
        except Profile.DoesNotExist:
            return AssignmentReport.objects.none()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)



















