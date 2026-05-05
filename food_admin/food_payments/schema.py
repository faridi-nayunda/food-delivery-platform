import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.payment_dto import PaymentObject, PaymentFilteringInput
from food_dto_builder.payment_builder import PaymentBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def get_payments(self, info: Info, filtering: Optional[PaymentFilteringInput] = None) -> ListResponse[PaymentObject]:
        from food_payments.models import Payment

        filters = Q(is_deleted=False)
        auth = info.context.auth
        
        # Security rules
        if not auth.is_super_admin:
            if auth.profile_type == 'CUSTOMER':
                filters &= Q(order__customer__pk=auth.user_id)
            elif auth.profile_type == 'MERCHANT':
                filters &= Q(order__restaurant__owner__pk=auth.user_id)
            elif auth.profile_type == 'COURIER':
                return ListResponse(response=ResponseObjects.get_response(0, "Unauthorized"), data=None)

        if filtering:
            if filtering.order_id:
                filters &= Q(order__unique_id=filtering.order_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.method:
                filters &= Q(method=filtering.method.value)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Payment,
            filters=filters,
            builder_function=PaymentBuilder.get_payment_data,
            filtering=filtering,
        )

    @strawberry.field
    @authenticated_required()
    def get_payment(self, info: Info, unique_id: str) -> SingleResponse[PaymentObject]:
        from food_payments.models import Payment
        
        payment = Payment.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not payment:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        if not auth.is_super_admin:
            if auth.profile_type == 'CUSTOMER' and payment.order.customer.pk != auth.user_id:
                return SingleResponse(response=ResponseObjects.get_response(0, "Unauthorized"), data=None)
            elif auth.profile_type == 'MERCHANT' and payment.order.restaurant.owner.pk != auth.user_id:
                return SingleResponse(response=ResponseObjects.get_response(0, "Unauthorized"), data=None)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=PaymentBuilder.get_payment_data(str(payment.unique_id)),
        )
