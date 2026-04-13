import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.fuel_station_dto import FuelStationObject, FuelStationFilteringInput
from care_dto_builder.fuel_station_builder import FuelStationBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data


@strawberry.type
class Query:

    @strawberry.field
    def get_fuel_stations(self, info: Info, filtering: Optional[FuelStationFilteringInput] = None) -> ListResponse[FuelStationObject]:
        from care_fuel_stations.models import FuelStation

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.city:
                filters &= Q(city__icontains=filtering.city)
            if filtering.has_diesel is not None:
                filters &= Q(has_diesel=filtering.has_diesel)
            if filtering.has_petrol is not None:
                filters &= Q(has_petrol=filtering.has_petrol)
            if filtering.has_ev is not None:
                filters &= Q(has_ev=filtering.has_ev)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=FuelStation,
            filters=filters,
            builder_function=FuelStationBuilder.get_fuel_station_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    def get_fuel_station(self, info: Info, unique_id: str) -> SingleResponse[FuelStationObject]:
        data = FuelStationBuilder.get_fuel_station_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
