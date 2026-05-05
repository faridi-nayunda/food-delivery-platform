from django.contrib import admin
from food_restaurants.models import Restaurant, RestaurantOperatingHours

@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'status', 'is_featured', 'is_active')

@admin.register(RestaurantOperatingHours)
class RestaurantOperatingHoursAdmin(admin.ModelAdmin):
    list_display = ('restaurant', 'day', 'open_time', 'close_time', 'is_closed')
