import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.courier_dto import CourierProfileObject, DeliveryAssignmentObject, DeliveryAssignmentFilteringInput
from food_dto_builder.courier_builder import CourierBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required, login_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_couriers'])
    def get_couriers(self, info: Info) -> ListResponse[CourierProfileObject]:
        from food_couriers.models import CourierProfile
        filters = Q(is_deleted=False)
        return get_paginated_data(
            model=CourierProfile,
            filters=filters,
            builder_function=CourierBuilder.get_courier_profile_data,
            filtering=None,
        )

    @strawberry.field
    @authenticated_required()
    def get_delivery_assignments(self, info: Info, filtering: Optional[DeliveryAssignmentFilteringInput] = None) -> ListResponse[DeliveryAssignmentObject]:
        from food_couriers.models import DeliveryAssignment

        filters = Q(is_deleted=False)
        auth = info.context.auth
        
        if not auth.is_super_admin:
            if auth.profile_type == 'COURIER':
                filters &= Q(courier__user__pk=auth.user_id)
            elif auth.profile_type == 'CUSTOMER':
                filters &= Q(order__customer__pk=auth.user_id)
            elif auth.profile_type == 'MERCHANT':
                filters &= Q(order__restaurant__owner__pk=auth.user_id)

        if filtering:
            if filtering.courier_id:
                filters &= Q(courier__unique_id=filtering.courier_id)
            if filtering.order_id:
                filters &= Q(order__unique_id=filtering.order_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=DeliveryAssignment,
            filters=filters,
            builder_function=CourierBuilder.get_delivery_assignment_data,
            filtering=filtering,
        )

    @strawberry.field
    @authenticated_required()
    def my_courier_profile(self, info: Info) -> SingleResponse[CourierProfileObject]:
        from food_couriers.models import CourierProfile
        auth = info.context.auth
        profile = CourierProfile.objects.filter(user__pk=auth.user_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=CourierBuilder.get_courier_profile_data(str(profile.unique_id)),
        )
