# backend/operations/views.py
from rest_framework import viewsets, permissions, views, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from django.utils import timezone
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import Zone, Route, Truck, TruckLocation, Assignment, CollectionSchedule
from .serializers import ZoneSerializer, RouteSerializer, TruckSerializer, TruckLocationSerializer, AssignmentSerializer, CollectionScheduleSerializer
from waste.models import Report

class ZoneViewSet(viewsets.ModelViewSet):
    queryset = Zone.objects.all()
    serializer_class = ZoneSerializer
    permission_classes = [permissions.IsAuthenticated]

class RouteViewSet(viewsets.ModelViewSet):
    queryset = Route.objects.all()
    serializer_class = RouteSerializer
    permission_classes = [permissions.IsAuthenticated]

class TruckViewSet(viewsets.ModelViewSet):
    queryset = Truck.objects.all()
    serializer_class = TruckSerializer
    permission_classes = [permissions.IsAuthenticated]

class TruckLocationIngestView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        serializer = TruckLocationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = serializer.save()
        # broadcast to WebSocket group
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            "truck_positions",
            {"type":"truck_position","data":{
                "truck": obj.truck.id, "lat": obj.lat, "lng": obj.lng, "timestamp": obj.timestamp.isoformat()
            }}
        )
        return Response({"ok": True})

class AssignmentViewSet(viewsets.ModelViewSet):
    queryset = Assignment.objects.all()
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

class CollectionScheduleViewSet(viewsets.ModelViewSet):
    queryset = CollectionSchedule.objects.all().order_by('-created_at')
    serializer_class = CollectionScheduleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # expects: waste_report (id), truck (id), collection_time (ISO)
        waste_report_id = request.data.get('waste_report')
        truck_id = request.data.get('truck')
        collection_time = request.data.get('collection_time')
        waste_report = get_object_or_404(Report, pk=waste_report_id)
        truck = None
        if truck_id:
            truck = get_object_or_404(Truck, pk=truck_id)
        sched = CollectionSchedule.objects.create(waste_report=waste_report, truck=truck, collection_time=collection_time, assigned_by=request.user)
        # update report: status or link
        waste_report.resolved = False
        waste_report.save()
        # notify admins/resident via channels
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            "admin_alerts",
            {"type":"admin_alert","data":{
                "title":"New Schedule",
                "message":f"Report {waste_report.id} scheduled at {collection_time}"
            }}
        )
        serializer = self.get_serializer(sched)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class KPIView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        # get basic stats
        pickups_today = Report.objects.filter(created_at__date=timezone.now().date()).count()
        incidents_today = Report.objects.filter(created_at__date=timezone.now().date()).count()
        active_trucks = Truck.objects.count()
        return Response({
            'pickups_today': pickups_today,
            'incidents_today': incidents_today,
            'active_trucks': active_trucks,
            'server_time': timezone.now().isoformat()
        })
