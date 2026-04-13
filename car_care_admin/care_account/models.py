import uuid
from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import UserProfileType


class UsersProfiles(BaseModel):
    user         = models.OneToOneField(User, related_name='user_profile', on_delete=models.CASCADE)
    profile_type = models.CharField(
        choices=UserProfileType.choices(),
        max_length=50,
        default=UserProfileType.CAR_OWNER.value,
        db_index=True,
    )
    photo        = models.CharField(max_length=600, default='/profiles/default.png', blank=True, null=True)
    is_verified  = models.BooleanField(default=False)

    class Meta:
        db_table     = 'user_profiles'
        ordering     = ['-primary_key']
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'

    def __str__(self):
        return f'{self.user.email} ({self.profile_type})'

    def get_assigned_role(self):
        return getattr(self.user, 'assigned_role', None)


class PasswordResetToken(models.Model):
    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reset_tokens')
    token      = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used    = models.BooleanField(default=False)

    class Meta:
        db_table = 'password_reset_tokens'

    def __str__(self):
        return f'{self.user.email} - {self.token}'
