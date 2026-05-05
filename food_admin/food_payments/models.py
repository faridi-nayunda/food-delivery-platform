import shortuuid
from django.db import models
from food_mixins.models import BaseModel
from food_orders.models import Order
from food_dto.enums import PaymentStatus, PaymentMethod


class Payment(BaseModel):
    order            = models.OneToOneField(Order, related_name='payment', on_delete=models.CASCADE)
    amount           = models.DecimalField(max_digits=10, decimal_places=2)
    method           = models.CharField(choices=PaymentMethod.choices(), max_length=50)
    status           = models.CharField(choices=PaymentStatus.choices(), max_length=50, default=PaymentStatus.PENDING.value)
    transaction_id   = models.CharField(max_length=100, unique=True, db_index=True)
    paid_at          = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table     = 'payments'
        ordering     = ['-primary_key']
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'

    def save(self, *args, **kwargs):
        if not self.transaction_id:
            self.transaction_id = f"TXN-{shortuuid.ShortUUID().random(length=12).upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.transaction_id} - {self.status}'
