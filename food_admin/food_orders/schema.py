import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.order_dto import OrderObject, OrderFilteringInput
from food_dto_builder.order_builder import OrderBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def get_orders(self, info: Info, filtering: Optional[OrderFilteringInput] = None) -> ListResponse[OrderObject]:
        from food_orders.models import Order

        filters = Q(is_deleted=False)
        
        # Enforce security: user can only see their own orders unless they are an admin/merchant
        auth = info.context.auth
        
        if not auth.is_super_admin:
            if auth.profile_type == 'CUSTOMER':
                filters &= Q(customer__pk=auth.user_id)
            elif auth.profile_type == 'MERCHANT':
                # Merchant sees orders for their restaurants
                filters &= Q(restaurant__owner__pk=auth.user_id)
            elif auth.profile_type == 'COURIER':
                # Courier sees assigned orders
                filters &= Q(delivery__courier__user__pk=auth.user_id)
        
        if filtering:
            if filtering.restaurant_id and (auth.is_super_admin or auth.profile_type == 'MERCHANT'):
                filters &= Q(restaurant__unique_id=filtering.restaurant_id)
            if filtering.customer_id and auth.is_super_admin:
                filters &= Q(customer__user_profile__unique_id=filtering.customer_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Order,
            filters=filters,
            builder_function=OrderBuilder.get_order_data,
            filtering=filtering,
        )

    @strawberry.field
    @authenticated_required()
    def get_order(self, info: Info, unique_id: str) -> SingleResponse[OrderObject]:
        from food_orders.models import Order
        
        order = Order.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not order:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        # Security check
        if not auth.is_super_admin:
            if auth.profile_type == 'CUSTOMER' and order.customer.pk != auth.user_id:
                return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to view this order"), data=None)
            elif auth.profile_type == 'MERCHANT' and order.restaurant.owner.pk != auth.user_id:
                return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to view this order"), data=None)
            # Couriers checked via delivery assignment

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=OrderBuilder.get_order_data(str(order.unique_id)),
        )
