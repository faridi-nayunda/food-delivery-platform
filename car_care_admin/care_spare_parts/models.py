from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel


class SparePartCategory(BaseModel):
    name       = models.CharField(max_length=255)
    name_en    = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    icon_url   = models.CharField(max_length=600, null=True, blank=True)

    class Meta:
        db_table = 'spare_part_categories'
        ordering = ['name']
        verbose_name = 'Spare Part Category'
        verbose_name_plural = 'Spare Part Categories'

    def __str__(self):
        return self.name


class SparePart(BaseModel):
    category   = models.ForeignKey(SparePartCategory, related_name='parts', on_delete=models.CASCADE)
    seller     = models.ForeignKey(User, related_name='spare_parts', null=True, blank=True, on_delete=models.SET_NULL)
    name       = models.CharField(max_length=255)
    name_en    = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    price      = models.FloatField(default=0)
    brand      = models.CharField(max_length=100, null=True, blank=True)
    compatibility = models.TextField(null=True, blank=True)
    image_url  = models.CharField(max_length=600, null=True, blank=True)
    in_stock   = models.BooleanField(default=True)

    class Meta:
        db_table = 'spare_parts'
        ordering = ['-primary_key']
        verbose_name = 'Spare Part'
        verbose_name_plural = 'Spare Parts'

    def __str__(self):
        return self.name
