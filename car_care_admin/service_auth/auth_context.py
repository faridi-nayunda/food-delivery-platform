from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class AuthContext:
    user_id: int
    username: str
    email: str
    profile_type: str
    permissions: List[str]
    is_super_admin: bool = False


def build_auth_context(request) -> Optional[AuthContext]:
    """
    Extract the authenticated user from an OAuth2 Bearer token.
    Uses django-oauth-toolkit's AccessToken model to resolve the user,
    then loads their permissions from the assigned role.
    """
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None

    token_str = auth_header.replace('Bearer ', '').strip()
    if not token_str:
        return None

    try:
        from oauth2_provider.models import AccessToken
        from django.utils import timezone

        token = AccessToken.objects.filter(token=token_str, expires__gt=timezone.now()).select_related('user').first()
        if not token or not token.user or not token.user.is_active:
            return None

        user = token.user

        # Gather permissions from assigned role
        permissions: List[str] = []
        is_super_admin = False
        assigned = getattr(user, 'assigned_role', None)
        if assigned and assigned.role:
            role = assigned.role
            is_super_admin = role.is_super_admin
            permissions = list(
                role.role_permissions
                .filter(is_active=True, permission__is_active=True)
                .values_list('permission__code', flat=True)
            )

        profile = getattr(user, 'user_profile', None)
        profile_type = profile.profile_type if profile else 'NORMAL_USER'

        return AuthContext(
            user_id=user.pk,
            username=user.username,
            email=user.email,
            profile_type=profile_type,
            permissions=permissions,
            is_super_admin=is_super_admin,
        )
    except Exception:
        return None
