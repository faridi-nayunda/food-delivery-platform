from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel


class Driver(BaseModel):
    owner      = models.ForeignKey(User, related_name='drivers', on_delete=models.CASCADE)
    name       = models.CharField(max_length=255)
    phone      = models.CharField(max_length=20)
    license_number = models.CharField(max_length=50, null=True, blank=True)
    license_expiry = models.DateTimeField(null=True, blank=True)
    avatar_url = models.CharField(max_length=600, null=True, blank=True)

    class Meta:
        db_table = 'fleet_drivers'
        ordering = ['-primary_key']
        verbose_name = 'Driver'
        verbose_name_plural = 'Drivers'

    def __str__(self):
        return self.name


class DriverAssignment(BaseModel):
    driver     = models.ForeignKey(Driver, related_name='assignments', on_delete=models.CASCADE)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='driver_assignments', on_delete=models.CASCADE)
    start_date = models.DateTimeField()
    end_date   = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'driver_assignments'
        ordering = ['-primary_key']
        verbose_name = 'Driver Assignment'
        verbose_name_plural = 'Driver Assignments'

    def __str__(self):
        return f'{self.driver.name} -> {self.vehicle}'
