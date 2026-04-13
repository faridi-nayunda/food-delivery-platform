import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.parking_dto import ParkingSpotObject, ParkingReservationObject, ParkingFilteringInput, ReservationFilteringInput
from care_dto_builder.parking_builder import ParkingBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    def get_parking_spots(self, info: Info, filtering: Optional[ParkingFilteringInput] = None) -> ListResponse[ParkingSpotObject]:
        from care_parking.models import ParkingSpot

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.city:
                filters &= Q(city__icontains=filtering.city)
            if filtering.parking_type:
                filters &= Q(parking_type=filtering.parking_type.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ParkingSpot,
            filters=filters,
            builder_function=ParkingBuilder.get_parking_spot_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    def get_parking_spot(self, info: Info, unique_id: str) -> SingleResponse[ParkingSpotObject]:
        data = ParkingBuilder.get_parking_spot_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_reservations(self, info: Info, filtering: Optional[ReservationFilteringInput] = None) -> ListResponse[ParkingReservationObject]:
        from care_parking.models import ParkingReservation

        auth = info.context.auth
        filters = Q(is_deleted=False, user__pk=auth.user_id)

        if filtering:
            if filtering.parking_id:
                filters &= Q(parking__unique_id=filtering.parking_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ParkingReservation,
            filters=filters,
            builder_function=ParkingBuilder.get_parking_reservation_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
