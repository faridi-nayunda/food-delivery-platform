import strawberry
from typing import Optional, List
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.maintenance_dto import MaintenanceScheduleObject, MaintenanceFilteringInput
from care_dto_builder.maintenance_builder import MaintenanceBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def get_vehicle_maintenance(self, info: Info, vehicle_id: str, filtering: Optional[MaintenanceFilteringInput] = None) -> ListResponse[MaintenanceScheduleObject]:
        from care_maintenance.models import MaintenanceSchedule
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, vehicle=vehicle)

        if filtering:
            if filtering.is_overdue is not None:
                filters &= Q(is_overdue=filtering.is_overdue)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=MaintenanceSchedule,
            filters=filters,
            builder_function=MaintenanceBuilder.get_maintenance_schedule_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def get_maintenance_alerts(self, info: Info, vehicle_id: str) -> ListResponse[MaintenanceScheduleObject]:
        from care_maintenance.models import MaintenanceSchedule
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        overdue = MaintenanceSchedule.objects.filter(
            is_deleted=False, vehicle=vehicle, is_overdue=True,
        )
        data = [MaintenanceBuilder.get_maintenance_schedule_data(str(m.unique_id)) for m in overdue]

        return ListResponse(
            response=ResponseObjects.get_response(1),
            data=data,
        )
