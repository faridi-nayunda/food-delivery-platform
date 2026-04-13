import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, ListResponse, SingleResponse
from care_dto.uaa_dto import RoleObject, PermissionObject, PermissionGroupObject
from care_dto_builder.uaa_builder import UAABuilder
from service_auth.decorators import login_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_roles(self, info: Info) -> ListResponse[RoleObject]:
        from care_uaa.models import UserRoles
        roles = UserRoles.objects.filter(is_active=True, is_deleted=False)
        data = [UAABuilder.get_role_data(str(r.unique_id)) for r in roles]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_role(self, info: Info, unique_id: str) -> SingleResponse[RoleObject]:
        data = UAABuilder.get_role_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_permissions(self, info: Info) -> ListResponse[PermissionObject]:
        from care_uaa.models import UserPermissions
        perms = UserPermissions.objects.filter(is_active=True, is_deleted=False)
        data = [UAABuilder.get_permission_data(str(p.unique_id)) for p in perms]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_permission_groups(self, info: Info) -> ListResponse[PermissionGroupObject]:
        from care_uaa.models import UserPermissionsGroup
        groups = UserPermissionsGroup.objects.filter(is_active=True, is_deleted=False)
        data = [UAABuilder.get_permission_group_data(str(g.unique_id), include_permissions=True) for g in groups]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)
