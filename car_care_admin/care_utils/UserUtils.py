from django.contrib.auth.models import User


class UserUtils:

    @staticmethod
    def get_user_by_email(email: str) -> User | None:
        return User.objects.filter(email=email, is_active=True).first()

    @staticmethod
    def get_user_from_token(token_str: str):
        """
        Resolve a User from an OAuth2 Bearer token string.
        Returns (user, permissions_list) or (None, []).
        """
        try:
            from oauth2_provider.models import AccessToken
            from django.utils import timezone
            token = AccessToken.objects.filter(
                token=token_str,
                expires__gt=timezone.now(),
            ).select_related('user').first()
            if not token or not token.user:
                return None, []
            user = token.user
            permissions = []
            assigned = getattr(user, 'assigned_role', None)
            if assigned:
                permissions = list(
                    assigned.role.role_permissions
                    .filter(is_active=True, permission__is_active=True)
                    .values_list('permission__code', flat=True)
                )
            return user, permissions
        except Exception:
            return None, []

    @staticmethod
    def build_me_response(user: User) -> dict:
        """Build the /api/me JSON response payload."""
        profile = getattr(user, 'user_profile', None)
        assigned = getattr(user, 'assigned_role', None)

        permissions = []
        role_data = None
        if assigned:
            role = assigned.role
            permissions = list(
                role.role_permissions
                .filter(is_active=True, permission__is_active=True)
                .values_list('permission__code', flat=True)
            )
            role_data = {
                'uniqueId': str(role.unique_id),
                'name': role.name,
                'isSuperAdmin': role.is_super_admin,
            }

        return {
            'uniqueId': str(profile.unique_id) if profile else None,
            'firstName': user.first_name,
            'lastName': user.last_name,
            'email': user.email,
            'profileType': profile.profile_type if profile else None,
            'photo': profile.photo if profile else None,
            'isActive': user.is_active,
            'isVerified': profile.is_verified if profile else False,
            'role': role_data,
            'permissions': permissions,
        }
