import strawberry
from strawberry.types import Info
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.uaa_dto import RoleObject, RoleInput, AssignRoleInput
from food_dto_builder.uaa_builder import UAABuilder
from service_auth.decorators import login_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def create_role(self, info: Info, input: RoleInput) -> SingleResponse[RoleObject]:
        from food_uaa.models import UserRoles, UserPermissions, UserRolesPermissions

        if UserRoles.objects.filter(name=input.name, is_deleted=False).exists():
            return SingleResponse(response=ResponseObjects.get_response(4), data=None)

        role = UserRoles.objects.create(
            name=input.name,
            is_super_admin=input.is_super_admin,
        )

        for code in input.permissions:
            perm = UserPermissions.objects.filter(code=code).first()
            if perm:
                UserRolesPermissions.objects.create(role=role, permission=perm)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def update_role(self, info: Info, input: RoleInput) -> SingleResponse[RoleObject]:
        from food_uaa.models import UserRoles, UserPermissions, UserRolesPermissions

        role = UserRoles.objects.filter(unique_id=input.unique_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if UserRoles.objects.filter(name=input.name, is_deleted=False).exclude(pk=role.pk).exists():
            return SingleResponse(response=ResponseObjects.get_response(4), data=None)

        role.name = input.name
        role.is_super_admin = input.is_super_admin
        role.save()

        UserRolesPermissions.objects.filter(role=role).delete()
        for code in input.permissions:
            perm = UserPermissions.objects.filter(code=code).first()
            if perm:
                UserRolesPermissions.objects.create(role=role, permission=perm)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=UAABuilder.get_role_data(str(role.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_roles'])
    def delete_role(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from food_uaa.models import UserRoles
        role = UserRoles.objects.filter(unique_id=unique_id).first()
        if not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if role.is_system_default:
            return SingleResponse(response=ResponseObjects.get_response(0, "Cannot delete system default role"), data=None)

        role.is_deleted = True
        role.is_active = False
        role.save()
        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def assign_role(self, info: Info, input: AssignRoleInput) -> SingleResponse[None]:
        from food_account.models import UsersProfiles
        from food_uaa.models import UserRoles, UsersAssignedRoles

        profile = UsersProfiles.objects.filter(unique_id=input.user_id).first()
        role = UserRoles.objects.filter(unique_id=input.role_id).first()

        if not profile or not role:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        assigned, created = UsersAssignedRoles.objects.get_or_create(user=profile.user, defaults={'role': role})
        if not created:
            assigned.role = role
            assigned.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
