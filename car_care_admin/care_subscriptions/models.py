from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import PlanInterval, SubscriptionStatus


class Plan(BaseModel):
    name       = models.CharField(max_length=255)
    name_en    = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    price      = models.FloatField(default=0)
    interval   = models.CharField(choices=PlanInterval.choices(), max_length=20, default=PlanInterval.MONTHLY.value)
    features   = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'subscription_plans'
        ordering = ['price']
        verbose_name = 'Plan'
        verbose_name_plural = 'Plans'

    def __str__(self):
        return self.name


class Subscription(BaseModel):
    user       = models.ForeignKey(User, related_name='subscriptions', on_delete=models.CASCADE)
    plan       = models.ForeignKey(Plan, related_name='subscriptions', on_delete=models.CASCADE)
    status     = models.CharField(choices=SubscriptionStatus.choices(), max_length=20, default=SubscriptionStatus.ACTIVE.value)
    start_date = models.DateTimeField()
    end_date   = models.DateTimeField()
    auto_renew = models.BooleanField(default=True)

    class Meta:
        db_table = 'subscriptions'
        ordering = ['-primary_key']
        verbose_name = 'Subscription'
        verbose_name_plural = 'Subscriptions'

    def __str__(self):
        return f'{self.user.email} - {self.plan.name}'
