from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import ParkingType, ReservationStatus


class ParkingSpot(BaseModel):
    name       = models.CharField(max_length=255)
    address    = models.CharField(max_length=500)
    city       = models.CharField(max_length=100)
    latitude   = models.FloatField()
    longitude  = models.FloatField()
    capacity   = models.IntegerField(default=0)
    available_spots = models.IntegerField(default=0)
    price_per_hour = models.FloatField(default=0)
    parking_type = models.CharField(choices=ParkingType.choices(), max_length=20, default=ParkingType.LOT.value)

    class Meta:
        db_table = 'parking_spots'
        ordering = ['-primary_key']
        verbose_name = 'Parking Spot'
        verbose_name_plural = 'Parking Spots'

    def __str__(self):
        return self.name


class ParkingReservation(BaseModel):
    user       = models.ForeignKey(User, related_name='parking_reservations', on_delete=models.CASCADE)
    parking    = models.ForeignKey(ParkingSpot, related_name='reservations', on_delete=models.CASCADE)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='parking_reservations', null=True, blank=True, on_delete=models.SET_NULL)
    start_time = models.DateTimeField()
    end_time   = models.DateTimeField(null=True, blank=True)
    status     = models.CharField(choices=ReservationStatus.choices(), max_length=20, default=ReservationStatus.ACTIVE.value)
    total_cost = models.FloatField(null=True, blank=True)

    class Meta:
        db_table = 'parking_reservations'
        ordering = ['-primary_key']
        verbose_name = 'Parking Reservation'
        verbose_name_plural = 'Parking Reservations'

    def __str__(self):
        return f'Reservation #{self.primary_key} - {self.parking.name}'
