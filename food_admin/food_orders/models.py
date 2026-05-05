import shortuuid
from django.db import models
from django.contrib.auth.models import User
from food_mixins.models import BaseModel
from food_restaurants.models import Restaurant
from food_menus.models import MenuItem
from food_dto.enums import OrderStatus


class Order(BaseModel):
    customer        = models.ForeignKey(User, related_name='customer_orders', on_delete=models.CASCADE)
    restaurant      = models.ForeignKey(Restaurant, related_name='orders', on_delete=models.CASCADE)
    status          = models.CharField(choices=OrderStatus.choices(), max_length=50, default=OrderStatus.PENDING.value)
    order_number    = models.CharField(max_length=20, unique=True, db_index=True)
    subtotal        = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_fee    = models.DecimalField(max_digits=10, decimal_places=2)
    total           = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_address = models.CharField(max_length=500)
    delivery_lat    = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    delivery_lng    = models.DecimalField(max_digits=10, decimal_places=6, null=True, blank=True)
    notes           = models.TextField(blank=True)
    estimated_delivery = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table     = 'orders'
        ordering     = ['-primary_key']
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f"ORD-{shortuuid.ShortUUID().random(length=8).upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.order_number} - {self.status}'


class OrderItem(BaseModel):
    order       = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    menu_item   = models.ForeignKey(MenuItem, related_name='order_items', on_delete=models.CASCADE)
    quantity    = models.IntegerField()
    unit_price  = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    notes       = models.CharField(max_length=500, blank=True)

    class Meta:
        db_table     = 'order_items'
        ordering     = ['-primary_key']
        verbose_name = 'Order Item'
        verbose_name_plural = 'Order Items'

    def __str__(self):
        return f'{self.order.order_number} - {self.menu_item.name} x {self.quantity}'


class OrderStatusHistory(BaseModel):
    order      = models.ForeignKey(Order, related_name='status_history', on_delete=models.CASCADE)
    status     = models.CharField(choices=OrderStatus.choices(), max_length=50)
    note       = models.TextField(blank=True)
    changed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        db_table     = 'order_status_history'
        ordering     = ['-created_at']
        verbose_name = 'Order Status History'
        verbose_name_plural = 'Order Status Histories'

    def __str__(self):
        return f'{self.order.order_number} - {self.status}'
