from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import EmergencyType, EmergencyStatus


class EmergencyRequest(BaseModel):
    user       = models.ForeignKey(User, related_name='emergency_requests', on_delete=models.CASCADE)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='emergency_requests', null=True, blank=True, on_delete=models.SET_NULL)
    emergency_type = models.CharField(choices=EmergencyType.choices(), max_length=20)
    description = models.TextField(null=True, blank=True)
    latitude   = models.FloatField()
    longitude  = models.FloatField()
    address    = models.CharField(max_length=500, null=True, blank=True)
    status     = models.CharField(choices=EmergencyStatus.choices(), max_length=20, default=EmergencyStatus.REQUESTED.value)
    responder  = models.ForeignKey(User, related_name='emergency_responses', null=True, blank=True, on_delete=models.SET_NULL)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'emergency_requests'
        ordering = ['-primary_key']
        verbose_name = 'Emergency Request'
        verbose_name_plural = 'Emergency Requests'

    def __str__(self):
        return f'Emergency #{self.primary_key} - {self.emergency_type}'
