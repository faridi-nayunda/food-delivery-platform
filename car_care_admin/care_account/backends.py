from django.contrib.auth.backends import ModelBackend
from django.contrib.auth.models import User


class EmailBackend(ModelBackend):
    """Allow login with email address instead of username."""

    def authenticate(self, request, username=None, password=None, **kwargs):
        # username field may carry the email value (OAuth2 toolkit behaviour)
        email = username or kwargs.get('email')
        if not email:
            return None
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return None
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
