from django.db import models
from food_mixins.models import BaseModel
from food_restaurants.models import Restaurant
from food_dto.enums import MenuItemStatus


class MenuCategory(BaseModel):
    restaurant  = models.ForeignKey(Restaurant, related_name='menu_categories', on_delete=models.CASCADE)
    name        = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    sort_order  = models.IntegerField(default=0)

    class Meta:
        db_table     = 'menu_categories'
        ordering     = ['sort_order', '-primary_key']
        verbose_name = 'Menu Category'
        verbose_name_plural = 'Menu Categories'

    def __str__(self):
        return f'{self.restaurant.name} - {self.name}'


class MenuItem(BaseModel):
    category    = models.ForeignKey(MenuCategory, related_name='items', on_delete=models.CASCADE)
    restaurant  = models.ForeignKey(Restaurant, related_name='menu_items', on_delete=models.CASCADE)
    name        = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    price       = models.DecimalField(max_digits=10, decimal_places=2)
    image       = models.CharField(max_length=600, blank=True, null=True)
    status      = models.CharField(choices=MenuItemStatus.choices(), max_length=50, default=MenuItemStatus.AVAILABLE.value)
    is_popular  = models.BooleanField(default=False)
    prep_time   = models.IntegerField(default=15)  # minutes

    class Meta:
        db_table     = 'menu_items'
        ordering     = ['-primary_key']
        verbose_name = 'Menu Item'
        verbose_name_plural = 'Menu Items'

    def __str__(self):
        return f'{self.name} - {self.price}'
