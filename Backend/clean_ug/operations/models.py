# backend/operations/models.py
from django.db import models
from django.contrib.auth.models import User
from waste.models import Report

class Zone(models.Model):
    name = models.CharField(max_length=120)
    def __str__(self): return self.name

class Route(models.Model):
    zone = models.ForeignKey(Zone, on_delete=models.CASCADE, related_name='routes')
    name = models.CharField(max_length=120)
    def __str__(self): return f"{self.zone} - {self.name}"

class Truck(models.Model):
    name = models.CharField(max_length=120)
    company = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='company_trucks')
    plate = models.CharField(max_length=50, blank=True)
    def __str__(self): return self.name

class TruckLocation(models.Model):
    truck = models.ForeignKey(Truck, on_delete=models.CASCADE, related_name='locations')
    lat = models.FloatField()
    lng = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)

class Assignment(models.Model):
    route = models.ForeignKey(Route, on_delete=models.CASCADE, related_name='assignments')
    truck = models.ForeignKey(Truck, on_delete=models.SET_NULL, null=True, blank=True)
    scheduled_for = models.DateTimeField()
    status = models.CharField(max_length=20, default='SCHEDULED')  # SCHEDULED/ACTIVE/DONE

class CollectionSchedule(models.Model):
    waste_report = models.OneToOneField(Report, on_delete=models.CASCADE, related_name='collection_schedule')
    truck = models.ForeignKey(Truck, on_delete=models.SET_NULL, null=True, blank=True, related_name='schedules')
    collection_time = models.DateTimeField()
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='assigned_schedules')
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='SCHEDULED')  # SCHEDULED, IN_PROGRESS, COMPLETED

    def __str__(self):
        return f"Schedule {self.id} for report {self.waste_report.id}"
