from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PickupRequestViewSet, ReportViewSet, feedback, AssignmentViewSet, AssignmentReportViewSet

router = DefaultRouter()
router.register(r'pickups', PickupRequestViewSet, basename='pickups')
router.register(r'reports', ReportViewSet, basename='reports')
router.register(r'assignment', AssignmentViewSet,basename='assignment' )
router.register(r'assignment-report', AssignmentReportViewSet, basename='assignment_report' )

urlpatterns = [ 
    path('', include(router.urls)), 
    path('feedback/', feedback, name='feedback')
]
