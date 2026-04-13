import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, ListResponse
from care_dto.fleet_dto import DriverObject, DriverAssignmentObject, DriverFilteringInput
from care_dto_builder.fleet_builder import FleetBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def my_drivers(self, info: Info, filtering: Optional[DriverFilteringInput] = None) -> ListResponse[DriverObject]:
        from care_fleet.models import Driver

        auth = info.context.auth
        filters = Q(is_deleted=False, owner__pk=auth.user_id)

        if filtering:
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Driver,
            filters=filters,
            builder_function=FleetBuilder.get_driver_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def my_assignments(self, info: Info) -> ListResponse[DriverAssignmentObject]:
        from care_fleet.models import DriverAssignment

        auth = info.context.auth
        assignments = DriverAssignment.objects.filter(
            is_deleted=False,
            driver__owner__pk=auth.user_id,
        ).order_by('-primary_key')

        data = [FleetBuilder.get_assignment_data(str(a.unique_id)) for a in assignments]

        return ListResponse(response=ResponseObjects.get_response(1), data=data)
