from django.db import models
from django.contrib.auth.models import User
from food_mixins.models import BaseModel
from food_dto.enums import RestaurantStatus, RestaurantCategory, DayOfWeek


class Restaurant(BaseModel):
    owner           = models.ForeignKey(User, related_name='owned_restaurants', on_delete=models.CASCADE)
    name            = models.CharField(max_length=255)
    slug            = models.SlugField(unique=True, max_length=255)
    description     = models.TextField(blank=True)
    category        = models.CharField(choices=RestaurantCategory.choices(), max_length=50)
    status          = models.CharField(choices=RestaurantStatus.choices(), max_length=50, default=RestaurantStatus.PENDING.value)
    logo            = models.CharField(max_length=600, default='/restaurants/default_logo.png')
    cover_image     = models.CharField(max_length=600, default='/restaurants/default_cover.png')
    address         = models.CharField(max_length=500)
    latitude        = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    longitude       = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    phone           = models.CharField(max_length=50, blank=True)
    email           = models.EmailField(blank=True)
    delivery_fee    = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    min_order       = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    avg_prep_time   = models.IntegerField(default=30)  # minutes
    rating          = models.DecimalField(max_digits=3, decimal_places=1, default=0.0)
    total_reviews   = models.IntegerField(default=0)
    is_featured     = models.BooleanField(default=False)

    class Meta:
        db_table     = 'restaurants'
        ordering     = ['-primary_key']
        verbose_name = 'Restaurant'
        verbose_name_plural = 'Restaurants'

    def __str__(self):
        return self.name


class RestaurantOperatingHours(BaseModel):
    restaurant = models.ForeignKey(Restaurant, related_name='operating_hours', on_delete=models.CASCADE)
    day        = models.CharField(choices=DayOfWeek.choices(), max_length=20)
    open_time  = models.TimeField()
    close_time = models.TimeField()
    is_closed  = models.BooleanField(default=False)

    class Meta:
        db_table     = 'restaurant_operating_hours'
        ordering     = ['restaurant', 'day']
        verbose_name = 'Operating Hour'
        verbose_name_plural = 'Operating Hours'
        unique_together = ('restaurant', 'day')

    def __str__(self):
        return f'{self.restaurant.name} - {self.day}'
