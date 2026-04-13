import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.vehicle_dto import VehicleObject, VehicleFilteringInput
from care_dto_builder.vehicle_builder import VehicleBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_vehicles'])
    def get_vehicles(self, info: Info, filtering: Optional[VehicleFilteringInput] = None) -> ListResponse[VehicleObject]:
        from care_vehicles.models import Vehicle

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.owner_id:
                filters &= Q(owner__user_profile__unique_id=filtering.owner_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.fuel_type:
                filters &= Q(fuel_type=filtering.fuel_type.value)
            if filtering.make:
                filters &= Q(make__icontains=filtering.make)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Vehicle,
            filters=filters,
            builder_function=VehicleBuilder.get_vehicle_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_vehicles'])
    def get_vehicle(self, info: Info, unique_id: str) -> SingleResponse[VehicleObject]:
        data = VehicleBuilder.get_vehicle_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_vehicles(self, info: Info, filtering: Optional[VehicleFilteringInput] = None) -> ListResponse[VehicleObject]:
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        filters = Q(is_deleted=False, owner__pk=auth.user_id)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.fuel_type:
                filters &= Q(fuel_type=filtering.fuel_type.value)
            if filtering.make:
                filters &= Q(make__icontains=filtering.make)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Vehicle,
            filters=filters,
            builder_function=VehicleBuilder.get_vehicle_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
