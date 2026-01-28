from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):
    CHOICE_ROLE =('RESIDENT', 'resident'),('STAFF','staff'),('ADMIN','admin'),('DRIVER','driver')
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    role = models.CharField(max_length=20, choices=CHOICE_ROLE, blank=True, default="RESIDENT")
    #permissions=models.JSONField(default=dict)

    def __str__(self):
        return f"{self.user.username}'s Profile"

class AppSettings(models.Model):
    key = models.CharField(max_length=255)
    value = models.BooleanField(default=False)
    description = models.TextField(default="")