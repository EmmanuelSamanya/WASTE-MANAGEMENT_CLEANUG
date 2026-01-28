# backend/waste/models.py
from django.db import models
from django.contrib.auth.models import User
from userAuthent.models import Profile
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class PickupRequest(models.Model):
    STATUS = (('PENDING','Pending'),('ASSIGNED','Assigned'),('COMPLETED','Completed'))
    requester = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pickup_requests')
    address = models.CharField(max_length=255)
    lat = models.FloatField(null=True, blank=True)
    lng = models.FloatField(null=True, blank=True)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self): return f"{self.requester} - {self.status}"

class Report(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255)
    email = models.EmailField()
    description = models.TextField()
    location = models.CharField(max_length=255)
    coordinates = models.JSONField()
    photo = models.ImageField(upload_to='reports/', null=True, blank=True)
    status= models.CharField(max_length=50, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name}'s Report"
    
class Feedback(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    report = models.ForeignKey(Report, on_delete=models.CASCADE)
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return f"Feedback on {self.report} by {self.user.username} at {self.timestamp}"
    
class Assignment(models.Model):
    report = models.OneToOneField(Report, on_delete=models.CASCADE)
    driver = models.ForeignKey(Profile, on_delete=models.CASCADE)
    assigned_at = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)

class AssignmentReport(models.Model):
    STATUS = (('PENDING','Pending'),('ACCEPTED','Accepted'),('REJECTED','Rejected'))
    assignment = models.ForeignKey('Assignment', on_delete=models.CASCADE)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS, default='PENDING')
    photo = models.ImageField(upload_to='assignment_reports/', null=True, blank=True)  # ✅ fixed typo in folder name
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    completed_at = models.DateTimeField(auto_now_add=True)

    