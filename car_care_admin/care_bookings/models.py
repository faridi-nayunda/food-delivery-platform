from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import BookingStatus


class Booking(BaseModel):
    user       = models.ForeignKey(User, related_name='bookings', on_delete=models.CASCADE)
    garage     = models.ForeignKey('care_garages.Garage', related_name='bookings', on_delete=models.CASCADE)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='bookings', on_delete=models.CASCADE)
    service    = models.ForeignKey('care_garages.GarageService', related_name='bookings', null=True, blank=True, on_delete=models.SET_NULL)
    date       = models.DateTimeField()
    time_slot  = models.CharField(max_length=50, null=True, blank=True)
    status     = models.CharField(choices=BookingStatus.choices(), max_length=20, default=BookingStatus.PENDING.value)
    notes      = models.TextField(null=True, blank=True)
    total_amount = models.FloatField(null=True, blank=True)

    class Meta:
        db_table = 'bookings'
        ordering = ['-primary_key']
        verbose_name = 'Booking'
        verbose_name_plural = 'Bookings'

    def __str__(self):
        return f'Booking #{self.primary_key} - {self.status}'
