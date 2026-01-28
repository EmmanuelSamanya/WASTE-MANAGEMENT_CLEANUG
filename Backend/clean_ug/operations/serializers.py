# backend/operations/serializers.py
from rest_framework import serializers
from .models import Zone, Route, Truck, TruckLocation, Assignment, CollectionSchedule

class ZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Zone
        fields = ['id','name']

class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = ['id','zone','name']

class TruckSerializer(serializers.ModelSerializer):
    class Meta:
        model = Truck
        fields = ['id','name','company','plate']

class TruckLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = TruckLocation
        fields = ['id','truck','lat','lng','timestamp']

class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = ['id','route','truck','scheduled_for','status']

class CollectionScheduleSerializer(serializers.ModelSerializer):
    waste_report = serializers.PrimaryKeyRelatedField(read_only=True)
    truck = TruckSerializer(read_only=True)
    class Meta:
        model = CollectionSchedule
        fields = ['id','waste_report','truck','collection_time','assigned_by','status','created_at']
