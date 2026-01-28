from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import PickupRequest, Report, Assignment, AssignmentReport


admin.site.register(PickupRequest)
admin.site.register(Report)
admin.site.register(Assignment)
admin.site.register(AssignmentReport)
