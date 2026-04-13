from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import ServiceCategory


class ServiceRecord(BaseModel):
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='service_records', on_delete=models.CASCADE)
    garage     = models.ForeignKey('care_garages.Garage', related_name='service_records', null=True, blank=True, on_delete=models.SET_NULL)
    service_name = models.CharField(max_length=255)
    service_name_en = models.CharField(max_length=255, null=True, blank=True)
    category   = models.CharField(choices=ServiceCategory.choices(), max_length=30, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    cost       = models.FloatField(default=0)
    mileage_at_service = models.IntegerField(null=True, blank=True)
    service_date = models.DateTimeField()
    receipt_url = models.CharField(max_length=600, null=True, blank=True)

    class Meta:
        db_table = 'service_records'
        ordering = ['-service_date']
        verbose_name = 'Service Record'
        verbose_name_plural = 'Service Records'

    def __str__(self):
        return f'{self.service_name} - {self.vehicle}'
