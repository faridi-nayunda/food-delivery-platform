from food_dto.uaa_dto import PermissionObject, PermissionGroupObject, RoleObject


class UAABuilder:

    @staticmethod
    def get_permission_data(unique_id: str):
        from food_uaa.models import UserPermissions
        perm = UserPermissions.objects.filter(unique_id=unique_id).first()
        if not perm:
            return None
        return PermissionObject(
            unique_id=str(perm.unique_id),
            name=perm.name,
            code=perm.code,
            is_active=perm.is_active,
        )

    @staticmethod
    def get_permission_group_data(unique_id: str):
        from food_uaa.models import UserPermissionsGroup
        group = UserPermissionsGroup.objects.filter(unique_id=unique_id).first()
        if not group:
            return None
            
        permissions = []
        for perm in group.get_permissions():
            p_data = UAABuilder.get_permission_data(str(perm.unique_id))
            if p_data:
                permissions.append(p_data)
                
        return PermissionGroupObject(
            unique_id=str(group.unique_id),
            name=group.name,
            description=group.description,
            is_active=group.is_active,
            permissions=permissions,
        )

    @staticmethod
    def get_role_data(unique_id: str):
        from food_uaa.models import UserRoles
        role = UserRoles.objects.filter(unique_id=unique_id).first()
        if not role:
            return None
            
        permissions = []
        for rp in role.get_permissions():
            if rp.permission and rp.permission.is_active:
                p_data = UAABuilder.get_permission_data(str(rp.permission.unique_id))
                if p_data:
                    permissions.append(p_data)

        return RoleObject(
            unique_id=str(role.unique_id),
            name=role.name,
            is_super_admin=role.is_super_admin,
            is_system_default=role.is_system_default,
            is_active=role.is_active,
            users_count=role.get_role_users_count(),
            permissions=permissions,
        )
