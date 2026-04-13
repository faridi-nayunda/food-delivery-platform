import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.emergency_dto import EmergencyRequestObject, EmergencyFilteringInput
from care_dto_builder.emergency_builder import EmergencyBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_services'])
    def get_emergencies(self, info: Info, filtering: Optional[EmergencyFilteringInput] = None) -> ListResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.user_id:
                filters &= Q(user__pk=filtering.user_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.emergency_type:
                filters &= Q(emergency_type=filtering.emergency_type.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=EmergencyRequest,
            filters=filters,
            builder_function=EmergencyBuilder.get_emergency_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    def get_emergency(self, info: Info, unique_id: str) -> SingleResponse[EmergencyRequestObject]:
        data = EmergencyBuilder.get_emergency_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_emergencies(self, info: Info, filtering: Optional[EmergencyFilteringInput] = None) -> ListResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest

        auth = info.context.auth
        filters = Q(is_deleted=False, user__pk=auth.user_id)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.emergency_type:
                filters &= Q(emergency_type=filtering.emergency_type.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=EmergencyRequest,
            filters=filters,
            builder_function=EmergencyBuilder.get_emergency_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
