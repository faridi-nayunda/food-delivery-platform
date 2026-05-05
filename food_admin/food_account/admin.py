from django.contrib import admin
from food_account.models import UsersProfiles

@admin.register(UsersProfiles)
class UsersProfilesAdmin(admin.ModelAdmin):
    list_display = ('user', 'profile_type', 'is_verified', 'is_active')
