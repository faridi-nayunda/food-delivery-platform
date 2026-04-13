import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.uaa_dto import (
    RoleObject, RoleInput,
    AssignRemoveRolePermissionsInput,
    AssignRoleInput, AssignedRoleObject,
)
from care_dto_builder.uaa_builder import UAABuilder
from service_auth.decorators import login_required


@strawberry.type
class Mutation:

    # -- Role -----------------------------------------------------------------

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def create_role(self, info: Info, input: RoleInput) -> SingleResponse[RoleObject]:
        from care_uaa.models import UserRoles, UserPermissions, UserRolesPermissions
        if UserRoles.objects.filter(name=input.name).exists():
            return SingleResponse(response=ResponseObjects.get_response(4), data=None)

        role = UserRoles.objects.create(
            name=input.name,
            is_super_admin=input.is_super_admin or False,
            is_system_default=input.is_system_default or False,
        )

        if input.permissions:
            for perm_uid in input.permissions:
                perm = UserPermissions.objects.filter(unique_id=perm_uid).first()
                if perm:
                    UserRolesPermissions.objects.get_or_create(role=role, permission=perm)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def update_role(self, info: Info, input: RoleInput) -> SingleResponse[RoleObject]:
        from care_uaa.models import UserRoles, UserPermissions, UserRolesPermissions
        role = UserRoles.objects.filter(unique_id=input.unique_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        role.name             = input.name
        role.is_super_admin   = input.is_super_admin   or role.is_super_admin
        role.is_system_default= input.is_system_default or role.is_system_default
        role.save()

        if input.permissions is not None:
            UserRolesPermissions.objects.filter(role=role).delete()
            for perm_uid in input.permissions:
                perm = UserPermissions.objects.filter(unique_id=perm_uid).first()
                if perm:
                    UserRolesPermissions.objects.create(role=role, permission=perm)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def delete_role(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_uaa.models import UserRoles
        role = UserRoles.objects.filter(unique_id=unique_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        role.is_deleted = True
        role.is_active  = False
        role.save()
        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def activate_deactivate_role(self, info: Info, unique_id: str) -> SingleResponse[RoleObject]:
        from care_uaa.models import UserRoles
        role = UserRoles.objects.filter(unique_id=unique_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        role.is_active = not role.is_active
        role.save()
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def assign_remove_role_permissions(
        self, info: Info, input: AssignRemoveRolePermissionsInput
    ) -> SingleResponse[RoleObject]:
        from care_uaa.models import UserRoles, UserPermissions, UserRolesPermissions
        role = UserRoles.objects.filter(unique_id=input.role_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.assigned_permissions:
            for perm_uid in input.assigned_permissions:
                perm = UserPermissions.objects.filter(unique_id=perm_uid).first()
                if perm:
                    UserRolesPermissions.objects.update_or_create(
                        role=role, permission=perm,
                        defaults={'is_active': True},
                    )

        if input.removed_permissions:
            for perm_uid in input.removed_permissions:
                perm = UserPermissions.objects.filter(unique_id=perm_uid).first()
                if perm:
                    UserRolesPermissions.objects.filter(
                        role=role, permission=perm,
                    ).update(is_active=False)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    # -- Assign Role to User --------------------------------------------------

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def assign_role_to_user(self, info: Info, input: AssignRoleInput) -> SingleResponse[AssignedRoleObject]:
        from care_uaa.models import UserRoles, UsersAssignedRoles
        from care_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(unique_id=input.user_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        role = UserRoles.objects.filter(unique_id=input.role_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        assigned, _ = UsersAssignedRoles.objects.update_or_create(
            user=profile.user,
            defaults={'role': role, 'is_active': True},
        )
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_assigned_role_data(str(assigned.unique_id)),
        )
