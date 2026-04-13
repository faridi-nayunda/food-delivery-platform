from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import GarageType, GarageStatus, ServiceCategory, DayOfWeek


class Garage(BaseModel):
    owner      = models.ForeignKey(User, related_name='garages', on_delete=models.CASCADE)
    name       = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    garage_type = models.CharField(choices=GarageType.choices(), max_length=30, default=GarageType.WORKSHOP.value)
    phone      = models.CharField(max_length=20)
    email      = models.CharField(max_length=255, null=True, blank=True)
    address    = models.CharField(max_length=500)
    city       = models.CharField(max_length=100)
    region     = models.CharField(max_length=100)
    latitude   = models.FloatField(null=True, blank=True)
    longitude  = models.FloatField(null=True, blank=True)
    rating     = models.FloatField(default=0)
    review_count = models.IntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    cover_image_url = models.CharField(max_length=600, null=True, blank=True)
    logo_url   = models.CharField(max_length=600, null=True, blank=True)
    status     = models.CharField(choices=GarageStatus.choices(), max_length=30, default=GarageStatus.PENDING_VERIFICATION.value)

    class Meta:
        db_table = 'garages'
        ordering = ['-primary_key']
        verbose_name = 'Garage'
        verbose_name_plural = 'Garages'

    def __str__(self):
        return self.name


class GarageService(BaseModel):
    garage     = models.ForeignKey(Garage, related_name='services', on_delete=models.CASCADE)
    name       = models.CharField(max_length=255)
    name_en    = models.CharField(max_length=255, null=True, blank=True)
    category   = models.CharField(choices=ServiceCategory.choices(), max_length=30)
    description = models.TextField(null=True, blank=True)
    base_price  = models.FloatField(default=0)
    estimated_minutes = models.IntegerField(null=True, blank=True)

    class Meta:
        db_table = 'garage_services'
        ordering = ['-primary_key']
        verbose_name = 'Garage Service'
        verbose_name_plural = 'Garage Services'

    def __str__(self):
        return f'{self.name} - {self.garage.name}'


class GarageHours(BaseModel):
    garage     = models.ForeignKey(Garage, related_name='hours', on_delete=models.CASCADE)
    day_of_week = models.CharField(choices=DayOfWeek.choices(), max_length=15)
    open_time  = models.CharField(max_length=10)
    close_time = models.CharField(max_length=10)
    is_closed  = models.BooleanField(default=False)

    class Meta:
        db_table = 'garage_hours'
        ordering = ['day_of_week']
        verbose_name = 'Garage Hours'
        verbose_name_plural = 'Garage Hours'

    def __str__(self):
        return f'{self.garage.name} - {self.day_of_week}'


class GarageBranch(BaseModel):
    garage     = models.ForeignKey(Garage, related_name='branches', on_delete=models.CASCADE)
    name       = models.CharField(max_length=255)
    address    = models.CharField(max_length=500)
    city       = models.CharField(max_length=100)
    region     = models.CharField(max_length=100)
    latitude   = models.FloatField(null=True, blank=True)
    longitude  = models.FloatField(null=True, blank=True)
    phone      = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        db_table = 'garage_branches'
        ordering = ['-primary_key']
        verbose_name = 'Garage Branch'
        verbose_name_plural = 'Garage Branches'

    def __str__(self):
        return f'{self.name} ({self.garage.name})'


class Staff(BaseModel):
    garage     = models.ForeignKey(Garage, related_name='staff', on_delete=models.CASCADE)
    user       = models.ForeignKey(User, related_name='staff_profiles', null=True, blank=True, on_delete=models.SET_NULL)
    name       = models.CharField(max_length=255)
    phone      = models.CharField(max_length=20)
    role       = models.CharField(max_length=100)
    specialties = models.TextField(null=True, blank=True)
    joined_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'garage_staff'
        ordering = ['-primary_key']
        verbose_name = 'Staff Member'
        verbose_name_plural = 'Staff Members'

    def __str__(self):
        return f'{self.name} ({self.garage.name})'


class GarageCustomer(BaseModel):
    garage     = models.ForeignKey(Garage, related_name='customers', on_delete=models.CASCADE)
    user       = models.ForeignKey(User, related_name='garage_customer_profiles', null=True, blank=True, on_delete=models.SET_NULL)
    name       = models.CharField(max_length=255)
    phone      = models.CharField(max_length=20)
    total_spent = models.FloatField(default=0)
    visit_count = models.IntegerField(default=0)
    last_visit  = models.DateTimeField(null=True, blank=True)
    notes       = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'garage_customers'
        ordering = ['-primary_key']
        verbose_name = 'Garage Customer'
        verbose_name_plural = 'Garage Customers'

    def __str__(self):
        return f'{self.name} ({self.garage.name})'
