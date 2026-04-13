from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import VehicleStatus, FuelType, Transmission


class Vehicle(BaseModel):
    owner    = models.ForeignKey(User, related_name='vehicles', on_delete=models.CASCADE)
    make     = models.CharField(max_length=100)
    model    = models.CharField(max_length=100)
    year     = models.IntegerField()
    plate_number  = models.CharField(max_length=20, unique=True)
    mileage       = models.IntegerField(null=True, blank=True)
    fuel_type     = models.CharField(choices=FuelType.choices(), max_length=20, null=True, blank=True)
    color         = models.CharField(max_length=50, null=True, blank=True)
    engine_size   = models.CharField(max_length=50, null=True, blank=True)
    transmission  = models.CharField(choices=Transmission.choices(), max_length=20, null=True, blank=True)
    image_url     = models.CharField(max_length=600, null=True, blank=True)
    status        = models.CharField(choices=VehicleStatus.choices(), max_length=20, default=VehicleStatus.ACTIVE.value)

    class Meta:
        db_table = 'vehicles'
        ordering = ['-primary_key']
        verbose_name = 'Vehicle'
        verbose_name_plural = 'Vehicles'

    def __str__(self):
        return f'{self.make} {self.model} ({self.plate_number})'
