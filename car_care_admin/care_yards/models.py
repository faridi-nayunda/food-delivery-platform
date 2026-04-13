from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import GarageStatus, YardVehicleStatus, InquiryStatus, FuelType, Transmission


class Yard(BaseModel):
    owner      = models.ForeignKey(User, related_name='yards', on_delete=models.CASCADE)
    name       = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    address    = models.CharField(max_length=500)
    city       = models.CharField(max_length=100)
    region     = models.CharField(max_length=100)
    latitude   = models.FloatField(null=True, blank=True)
    longitude  = models.FloatField(null=True, blank=True)
    phone      = models.CharField(max_length=20)
    email      = models.CharField(max_length=255, null=True, blank=True)
    is_verified = models.BooleanField(default=False)
    logo_url   = models.CharField(max_length=600, null=True, blank=True)
    cover_image_url = models.CharField(max_length=600, null=True, blank=True)
    rating     = models.FloatField(default=0)
    review_count = models.IntegerField(default=0)
    status     = models.CharField(choices=GarageStatus.choices(), max_length=30, default=GarageStatus.PENDING_VERIFICATION.value)

    class Meta:
        db_table = 'yards'
        ordering = ['-primary_key']
        verbose_name = 'Yard'
        verbose_name_plural = 'Yards'

    def __str__(self):
        return self.name


class YardVehicle(BaseModel):
    yard       = models.ForeignKey(Yard, related_name='vehicles', on_delete=models.CASCADE)
    make       = models.CharField(max_length=100)
    model      = models.CharField(max_length=100)
    year       = models.IntegerField()
    plate_number = models.CharField(max_length=20, null=True, blank=True)
    price      = models.FloatField(default=0)
    mileage    = models.IntegerField(null=True, blank=True)
    fuel_type  = models.CharField(choices=FuelType.choices(), max_length=20, null=True, blank=True)
    transmission = models.CharField(choices=Transmission.choices(), max_length=20, null=True, blank=True)
    color      = models.CharField(max_length=50, null=True, blank=True)
    engine_size = models.CharField(max_length=50, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    status     = models.CharField(choices=YardVehicleStatus.choices(), max_length=30, default=YardVehicleStatus.AVAILABLE.value)
    views      = models.IntegerField(default=0)
    image_urls = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'yard_vehicles'
        ordering = ['-primary_key']
        verbose_name = 'Yard Vehicle'
        verbose_name_plural = 'Yard Vehicles'

    def __str__(self):
        return f'{self.make} {self.model} ({self.yard.name})'


class BuyerInquiry(BaseModel):
    yard       = models.ForeignKey(Yard, related_name='inquiries', on_delete=models.CASCADE)
    yard_vehicle = models.ForeignKey(YardVehicle, related_name='inquiries', null=True, blank=True, on_delete=models.SET_NULL)
    buyer_name = models.CharField(max_length=255)
    buyer_phone = models.CharField(max_length=20)
    message    = models.TextField()
    status     = models.CharField(choices=InquiryStatus.choices(), max_length=20, default=InquiryStatus.NEW.value)
    response   = models.TextField(null=True, blank=True)
    responded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'buyer_inquiries'
        ordering = ['-primary_key']
        verbose_name = 'Buyer Inquiry'
        verbose_name_plural = 'Buyer Inquiries'

    def __str__(self):
        return f'{self.buyer_name} - {self.yard.name}'


class Sale(BaseModel):
    yard       = models.ForeignKey(Yard, related_name='sales', on_delete=models.CASCADE)
    yard_vehicle = models.OneToOneField(YardVehicle, related_name='sale', on_delete=models.CASCADE)
    buyer_name = models.CharField(max_length=255)
    buyer_phone = models.CharField(max_length=20)
    sale_price = models.FloatField()
    sale_date  = models.DateTimeField()
    notes      = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'yard_sales'
        ordering = ['-primary_key']
        verbose_name = 'Sale'
        verbose_name_plural = 'Sales'

    def __str__(self):
        return f'Sale - {self.yard_vehicle.make} {self.yard_vehicle.model}'
