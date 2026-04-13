from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import RequestStatus, RequestUrgency


class ServiceRequest(BaseModel):
    requester  = models.ForeignKey(User, related_name='service_requests', on_delete=models.CASCADE)
    mechanic   = models.ForeignKey('care_mechanics.MechanicProfile', related_name='service_requests', null=True, blank=True, on_delete=models.SET_NULL)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='service_requests', null=True, blank=True, on_delete=models.SET_NULL)
    description = models.TextField()
    location   = models.CharField(max_length=500, null=True, blank=True)
    latitude   = models.FloatField(null=True, blank=True)
    longitude  = models.FloatField(null=True, blank=True)
    urgency    = models.CharField(choices=RequestUrgency.choices(), max_length=20, default=RequestUrgency.MEDIUM.value)
    status     = models.CharField(choices=RequestStatus.choices(), max_length=20, default=RequestStatus.PENDING.value)
    scheduled_date = models.DateTimeField(null=True, blank=True)
    estimated_cost = models.FloatField(null=True, blank=True)
    actual_cost = models.FloatField(null=True, blank=True)
    notes      = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'service_requests'
        ordering = ['-primary_key']
        verbose_name = 'Service Request'
        verbose_name_plural = 'Service Requests'

    def __str__(self):
        return f'Request #{self.primary_key} - {self.status}'
