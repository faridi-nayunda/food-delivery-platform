import strawberry
from typing import Optional, List
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.uaa_dto import RoleObject, PermissionGroupObject, RoleFilteringInput
from food_dto_builder.uaa_builder import UAABuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import login_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_roles(self, info: Info, filtering: Optional[RoleFilteringInput] = None) -> ListResponse[RoleObject]:
        from food_uaa.models import UserRoles

        filters = Q(is_deleted=False)
        if filtering:
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=UserRoles,
            filters=filters,
            builder_function=UAABuilder.get_role_data,
            filtering=filtering,
        )

    @strawberry.field
    @login_required(['can_view_roles'])
    def get_permission_groups(self, info: Info) -> SingleResponse[List[PermissionGroupObject]]:
        from food_uaa.models import UserPermissionsGroup
        
        groups = UserPermissionsGroup.objects.filter(is_deleted=False, is_active=True).all()
        data = []
        for g in groups:
            g_data = UAABuilder.get_permission_group_data(str(g.unique_id))
            if g_data:
                data.append(g_data)
                
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=data,
        )
