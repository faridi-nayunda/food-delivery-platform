"""
Seeds default permission groups, permissions, and roles on startup.
Called once from care_backend/urls.py.
"""


def seed_permissions_and_roles():
    try:
        _run_seed()
    except Exception:
        # DB might not be ready during migrations; fail silently
        pass


def _run_seed():
    from care_uaa.models import (
        UserPermissionsGroup,
        UserPermissions,
        UserRoles,
        UserRolesPermissions,
    )
    from care_uaa.default_permissions import permission_groups, user_roles

    # -- 1. Permission groups & permissions -----------------------------------
    for group_data in permission_groups:
        group, _ = UserPermissionsGroup.objects.get_or_create(
            name=group_data['permission_group_name'],
            defaults={
                'description': group_data.get('permission_group_description', ''),
                'is_default': group_data.get('is_default', False),
            },
        )
        for perm_data in group_data.get('permissions', []):
            UserPermissions.objects.get_or_create(
                code=perm_data['code'],
                defaults={
                    'name': perm_data['name'],
                    'group': group,
                    'is_global': perm_data.get('is_global', False),
                },
            )

    # -- 2. Roles & role-permission assignments --------------------------------
    for role_data in user_roles:
        role, _ = UserRoles.objects.get_or_create(
            name=role_data['role_name'],
            defaults={
                'is_super_admin':    role_data.get('role_is_super_admin', False),
                'is_system_default': role_data.get('role_is_system_default', False),
            },
        )
        for perm_code in role_data.get('permissions', []):
            perm = UserPermissions.objects.filter(code=perm_code).first()
            if perm:
                UserRolesPermissions.objects.get_or_create(
                    role=role,
                    permission=perm,
                )
