from django.contrib.auth.models import User
from django.db import models
from food_mixins.models import BaseModel


class UserRoles(BaseModel):
    name              = models.CharField(max_length=255, unique=True)
    is_super_admin    = models.BooleanField(default=False)
    is_system_default = models.BooleanField(default=False)

    class Meta:
        db_table     = 'roles'
        ordering     = ['-primary_key']
        verbose_name = 'Role'
        verbose_name_plural = 'Roles'

    def __str__(self):
        return self.name

    def get_role_users_count(self):
        return self.assigned_users.filter(is_active=True).count()

    def get_permissions(self):
        return self.role_permissions.filter(is_active=True)


class UserPermissionsGroup(BaseModel):
    name        = models.CharField(max_length=255, unique=True)
    description = models.CharField(max_length=600, null=True, blank=True)
    is_default  = models.BooleanField(default=False)

    class Meta:
        db_table     = 'permissions_group'
        ordering     = ['-primary_key']
        verbose_name = 'Permissions Group'
        verbose_name_plural = 'Permissions Groups'

    def __str__(self):
        return self.name

    def get_permissions(self):
        return self.permissions.filter(is_active=True)


class UserPermissions(BaseModel):
    name      = models.CharField(max_length=255)
    code      = models.CharField(max_length=255, unique=True)
    group     = models.ForeignKey(
        UserPermissionsGroup,
        related_name='permissions',
        null=True,
        blank=True,
        on_delete=models.CASCADE,
    )
    is_global = models.BooleanField(default=False)

    class Meta:
        db_table     = 'permissions'
        ordering     = ['-primary_key']
        verbose_name = 'Permission'
        verbose_name_plural = 'Permissions'

    def __str__(self):
        return f'{self.name} ({self.code})'


class UserRolesPermissions(BaseModel):
    role       = models.ForeignKey(UserRoles,       related_name='role_permissions', on_delete=models.CASCADE)
    permission = models.ForeignKey(UserPermissions, related_name='roles',            on_delete=models.CASCADE)

    class Meta:
        db_table     = 'user_role_permissions'
        ordering     = ['-primary_key']
        verbose_name = 'Role Permission'
        verbose_name_plural = 'Role Permissions'
        unique_together = ('role', 'permission')

    def __str__(self):
        return f'{self.role.name} <-> {self.permission.name}'


class UsersAssignedRoles(BaseModel):
    role = models.ForeignKey(UserRoles, related_name='assigned_users', on_delete=models.CASCADE)
    user = models.OneToOneField(User,   related_name='assigned_role',  on_delete=models.CASCADE)

    class Meta:
        db_table     = 'user_assigned_roles'
        ordering     = ['-primary_key']
        verbose_name = 'Assigned Role'
        verbose_name_plural = 'Assigned Roles'

    def __str__(self):
        return f'{self.user.email} -> {self.role.name}'
