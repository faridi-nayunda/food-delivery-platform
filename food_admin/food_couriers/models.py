from django.db import models
from django.contrib.auth.models import User
from food_mixins.models import BaseModel
from food_orders.models import Order
from food_dto.enums import CourierStatus, DeliveryStatus


class CourierProfile(BaseModel):
    user             = models.OneToOneField(User, related_name='courier_profile', on_delete=models.CASCADE)
    vehicle_type     = models.CharField(max_length=50)  # motorcycle, bicycle, car
    license_number   = models.CharField(max_length=50, blank=True)
    status           = models.CharField(choices=CourierStatus.choices(), max_length=50, default=CourierStatus.OFFLINE.value)
    current_lat      = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    current_lng      = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    total_deliveries = models.IntegerField(default=0)
    rating           = models.DecimalField(max_digits=3, decimal_places=1, default=0.0)

    class Meta:
        db_table     = 'courier_profiles'
        ordering     = ['-primary_key']
        verbose_name = 'Courier Profile'
        verbose_name_plural = 'Courier Profiles'

    def __str__(self):
        return f'{self.user.email} - {self.vehicle_type}'


class DeliveryAssignment(BaseModel):
    order        = models.OneToOneField(Order, related_name='delivery', on_delete=models.CASCADE)
    courier      = models.ForeignKey(CourierProfile, related_name='deliveries', on_delete=models.CASCADE)
    status       = models.CharField(choices=DeliveryStatus.choices(), max_length=50, default=DeliveryStatus.ASSIGNED.value)
    picked_up_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table     = 'delivery_assignments'
        ordering     = ['-primary_key']
        verbose_name = 'Delivery Assignment'
        verbose_name_plural = 'Delivery Assignments'

    def __str__(self):
        return f'{self.order.order_number} -> {self.courier.user.email}'
