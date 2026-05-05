from django.db import models
from django.contrib.auth.models import User
from food_mixins.models import BaseModel


class Notification(BaseModel):
    user    = models.ForeignKey(User, related_name='notifications', on_delete=models.CASCADE)
    title   = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    
    # Optional metadata (e.g., related order_number)
    meta_data = models.JSONField(null=True, blank=True)

    class Meta:
        db_table     = 'notifications'
        ordering     = ['-primary_key']
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'

    def __str__(self):
        return f'{self.user.email} - {self.title}'
