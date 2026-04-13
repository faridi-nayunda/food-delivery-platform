from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel


class MechanicProfile(BaseModel):
    user         = models.OneToOneField(User, related_name='mechanic_profile', on_delete=models.CASCADE)
    bio          = models.TextField(null=True, blank=True)
    experience_years = models.IntegerField(null=True, blank=True)
    specialties  = models.TextField(null=True, blank=True)
    service_regions = models.TextField(null=True, blank=True)
    has_workshop = models.BooleanField(default=False)
    workshop_address = models.CharField(max_length=500, null=True, blank=True)
    comes_to_home = models.BooleanField(default=True)
    hourly_rate  = models.FloatField(null=True, blank=True)
    is_available = models.BooleanField(default=True)
    is_verified  = models.BooleanField(default=False)
    rating       = models.FloatField(default=0)
    review_count = models.IntegerField(default=0)
    cover_image_url = models.CharField(max_length=600, null=True, blank=True)
    latitude     = models.FloatField(null=True, blank=True)
    longitude    = models.FloatField(null=True, blank=True)

    class Meta:
        db_table = 'mechanic_profiles'
        ordering = ['-primary_key']
        verbose_name = 'Mechanic Profile'
        verbose_name_plural = 'Mechanic Profiles'

    def __str__(self):
        return f'{self.user.email} (Mechanic)'
