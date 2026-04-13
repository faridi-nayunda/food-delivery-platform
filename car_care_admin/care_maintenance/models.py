from django.db import models
from care_mixins.models import BaseModel


class MaintenanceSchedule(BaseModel):
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='maintenance_schedules', on_delete=models.CASCADE)
    service_name = models.CharField(max_length=255)
    service_name_en = models.CharField(max_length=255, null=True, blank=True)
    km_interval = models.IntegerField(default=0)
    month_interval = models.IntegerField(default=0)
    last_service_date = models.DateTimeField(null=True, blank=True)
    last_service_mileage = models.IntegerField(null=True, blank=True)
    next_due_date = models.DateTimeField(null=True, blank=True)
    next_due_mileage = models.IntegerField(null=True, blank=True)
    is_overdue = models.BooleanField(default=False)

    class Meta:
        db_table = 'maintenance_schedules'
        ordering = ['-primary_key']
        verbose_name = 'Maintenance Schedule'
        verbose_name_plural = 'Maintenance Schedules'

    def __str__(self):
        return f'{self.service_name} - Vehicle {self.vehicle_id}'
