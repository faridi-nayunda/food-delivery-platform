from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import NotificationType


class Notification(BaseModel):
    user       = models.ForeignKey(User, related_name='notifications', on_delete=models.CASCADE)
    notification_type = models.CharField(choices=NotificationType.choices(), max_length=30)
    title      = models.CharField(max_length=255)
    message    = models.TextField()
    data       = models.JSONField(null=True, blank=True)
    is_read    = models.BooleanField(default=False)

    class Meta:
        db_table = 'notifications'
        ordering = ['-primary_key']
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'

    def __str__(self):
        return f'{self.title} - {self.user.email}'
