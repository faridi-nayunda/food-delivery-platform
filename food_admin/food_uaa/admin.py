from django.contrib import admin
from food_uaa.models import UserRoles, UserPermissionsGroup, UserPermissions

@admin.register(UserRoles)
class UserRolesAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_super_admin', 'is_system_default', 'is_active')

@admin.register(UserPermissionsGroup)
class UserPermissionsGroupAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_default', 'is_active')

@admin.register(UserPermissions)
class UserPermissionsAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'group', 'is_global', 'is_active')
