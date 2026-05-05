from django.contrib import admin
from food_reviews.models import Review

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('order', 'customer', 'restaurant', 'rating', 'is_active')
