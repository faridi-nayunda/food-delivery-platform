from django.db import models
from care_mixins.models import BaseModel


class FuelLog(BaseModel):
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='fuel_logs', on_delete=models.CASCADE)
    liters     = models.FloatField()
    cost_per_liter = models.FloatField()
    total_cost = models.FloatField()
    mileage    = models.IntegerField()
    station    = models.CharField(max_length=255, null=True, blank=True)
    date       = models.DateTimeField()
    notes      = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'fuel_logs'
        ordering = ['-date']
        verbose_name = 'Fuel Log'
        verbose_name_plural = 'Fuel Logs'

    def __str__(self):
        return f'{self.liters}L - {self.vehicle}'
