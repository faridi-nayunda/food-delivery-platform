from care_dto.uaa_dto import (
    PermissionGroupObject,
    PermissionInGroupObject,
    PermissionObject,
    RoleObject,
    AssignedRoleObject,
)


class UAABuilder:

    @staticmethod
    def get_permission_group_data(unique_id: str, include_permissions: bool = False):
        from care_uaa.models import UserPermissionsGroup
        group = UserPermissionsGroup.objects.filter(unique_id=unique_id).first()
        if not group:
            return None
        permissions = None
        if include_permissions:
            permissions = [
                PermissionInGroupObject(
                    unique_id=str(p.unique_id),
                    name=p.name,
                    code=p.code,
                    is_active=p.is_active,
                )
                for p in group.permissions.filter(is_active=True)
            ]
        return PermissionGroupObject(
            unique_id=str(group.unique_id),
            name=group.name,
            description=group.description,
            is_default=group.is_default,
            is_active=group.is_active,
            permissions=permissions,
        )

    @staticmethod
    def get_permission_data(unique_id: str):
        from care_uaa.models import UserPermissions
        perm = UserPermissions.objects.filter(unique_id=unique_id).first()
        if not perm:
            return None
        return PermissionObject(
            unique_id=str(perm.unique_id),
            name=perm.name,
            code=perm.code,
            is_global=perm.is_global,
            is_active=perm.is_active,
            group=UAABuilder.get_permission_group_data(str(perm.group.unique_id)) if perm.group else None,
        )

    @staticmethod
    def get_role_data(unique_id: str):
        from care_uaa.models import UserRoles
        role = UserRoles.objects.filter(unique_id=unique_id).first()
        if not role:
            return None
        permissions = [
            UAABuilder.get_permission_data(str(rp.permission.unique_id))
            for rp in role.role_permissions.filter(is_active=True)
        ]
        return RoleObject(
            unique_id=str(role.unique_id),
            name=role.name,
            is_super_admin=role.is_super_admin,
            is_system_default=role.is_system_default,
            is_active=role.is_active,
            permissions=permissions,
        )

    @staticmethod
    def get_assigned_role_data(unique_id: str):
        from care_uaa.models import UsersAssignedRoles
        assigned = UsersAssignedRoles.objects.filter(unique_id=unique_id).first()
        if not assigned:
            return None
        return AssignedRoleObject(
            unique_id=str(assigned.unique_id),
            role=UAABuilder.get_role_data(str(assigned.role.unique_id)),
        )
