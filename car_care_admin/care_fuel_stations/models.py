from django.db import models
from care_mixins.models import BaseModel


class FuelStation(BaseModel):
    name       = models.CharField(max_length=255)
    brand      = models.CharField(max_length=100, null=True, blank=True)
    address    = models.CharField(max_length=500)
    city       = models.CharField(max_length=100)
    latitude   = models.FloatField()
    longitude  = models.FloatField()
    has_diesel = models.BooleanField(default=True)
    has_petrol = models.BooleanField(default=True)
    has_ev     = models.BooleanField(default=False)
    price_per_liter = models.FloatField(null=True, blank=True)

    class Meta:
        db_table = 'fuel_stations'
        ordering = ['-primary_key']
        verbose_name = 'Fuel Station'
        verbose_name_plural = 'Fuel Stations'

    def __str__(self):
        return self.name
