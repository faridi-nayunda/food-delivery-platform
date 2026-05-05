from django.contrib import admin
from food_couriers.models import CourierProfile, DeliveryAssignment

@admin.register(CourierProfile)
class CourierProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'vehicle_type', 'status', 'is_active')

@admin.register(DeliveryAssignment)
class DeliveryAssignmentAdmin(admin.ModelAdmin):
    list_display = ('order', 'courier', 'status', 'is_active')
