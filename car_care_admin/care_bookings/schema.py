import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.booking_dto import BookingObject, BookingFilteringInput
from care_dto_builder.booking_builder import BookingBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_bookings'])
    def get_bookings(self, info: Info, filtering: Optional[BookingFilteringInput] = None) -> ListResponse[BookingObject]:
        from care_bookings.models import Booking

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.user_id:
                filters &= Q(user__pk=filtering.user_id)
            if filtering.garage_id:
                filters &= Q(garage__unique_id=filtering.garage_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Booking,
            filters=filters,
            builder_function=BookingBuilder.get_booking_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_bookings'])
    def get_booking(self, info: Info, unique_id: str) -> SingleResponse[BookingObject]:
        data = BookingBuilder.get_booking_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_bookings(self, info: Info, filtering: Optional[BookingFilteringInput] = None) -> ListResponse[BookingObject]:
        from care_bookings.models import Booking

        auth = info.context.auth
        filters = Q(is_deleted=False, user__pk=auth.user_id)

        if filtering:
            if filtering.garage_id:
                filters &= Q(garage__unique_id=filtering.garage_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Booking,
            filters=filters,
            builder_function=BookingBuilder.get_booking_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
