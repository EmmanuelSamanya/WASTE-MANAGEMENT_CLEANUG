# backend/waste/serializers.py
from rest_framework import serializers
from .models import PickupRequest, Report, Feedback, Assignment,AssignmentReport
from userAuthent.serializers import ProfileSerializer
from userAuthent.models import Profile
from django.contrib.auth.models import User

class PickupRequestSerializer(serializers.ModelSerializer):
    requester = serializers.ReadOnlyField(source='requester.username')
    class Meta:
        model = PickupRequest
        fields = ['id','requester','address','lat','lng','notes','status','created_at']
        read_only_fields = ['requester','status','created_at']

class ReportSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(required=False)

    class Meta:
        model = Report
        fields = ['id', 'name', 'email', 'description', 'location', 'coordinates', 'photo', 'status','created_at']
        read_only_fields = ['user']

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Name cannot be empty.")
        return value

    def validate_email(self, value):
        return value.lower()

    def validate_coordinates(self, value):
        required_keys = ['latitude', 'longitude', 'accuracy', 'speed']
        if not isinstance(value, dict) or not all(key in value for key in required_keys):
            raise serializers.ValidationError("Coordinates must include latitude, longitude, accuracy, and speed.")
        return value
    
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'id']

class FeedbackSerializer(serializers.ModelSerializer):
    report_id = serializers.PrimaryKeyRelatedField(queryset=Report.objects.all(), source='report')
    sender = UserSerializer(source='user', read_only=True)

    class Meta:
        model = Feedback
        fields = ['id', 'report_id', 'message', 'timestamp', 'sender']
        read_only_fields = ['user', 'timestamp', 'sender']

    def validate_message(self, value):
        if not value.strip():
            raise serializers.ValidationError("Message cannot be empty.")
        return value

    def validate_report_id(self, report):
        user = self.context['request'].user
        try:
            profile = Profile.objects.get(user=user)
            if profile.role != 'STAFF' and report.user != user:
                raise serializers.ValidationError("You can only provide feedback on your own reports.")
        except Profile.DoesNotExist:
            raise serializers.ValidationError("You must have a profile to provide feedback.")
        return report
    

class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = ['id', 'report', 'driver', 'assigned_at']
        read_only_fields = ['id', 'assigned_at']


class AssignmentReportSerializer(serializers.ModelSerializer):
    class Meta:
        model= AssignmentReport
        fields = ['id', 'assignment', 'description', 'photo','completed_at', 'status']
        read_only_fields = ['id', 'completed_at']


class AssignmentReadSerializer(serializers.ModelSerializer):
    driver = ProfileSerializer()
    report = ReportSerializer()
    user = UserSerializer()
    class Meta:
        model = Assignment
        fields = ['id', 'report', 'driver', 'assigned_at', 'user']
        read_only_fields = ['id', 'assigned_at', 'user']



            




