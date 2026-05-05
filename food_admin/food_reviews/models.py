from django.db import models
from django.contrib.auth.models import User
from food_mixins.models import BaseModel
from food_orders.models import Order
from food_restaurants.models import Restaurant


class Review(BaseModel):
    order      = models.OneToOneField(Order, related_name='review', on_delete=models.CASCADE)
    customer   = models.ForeignKey(User, related_name='reviews', on_delete=models.CASCADE)
    restaurant = models.ForeignKey(Restaurant, related_name='reviews', on_delete=models.CASCADE)
    rating     = models.IntegerField()  # 1-5
    comment    = models.TextField(blank=True)

    class Meta:
        db_table     = 'reviews'
        ordering     = ['-primary_key']
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'

    def __str__(self):
        return f'{self.order.order_number} - {self.rating} Stars'
