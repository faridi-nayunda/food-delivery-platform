import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.subscription_dto import PlanObject, SubscriptionObject, SubscriptionFilteringInput
from care_dto_builder.subscription_builder import SubscriptionBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    def get_plans(self, info: Info) -> ListResponse[PlanObject]:
        from care_subscriptions.models import Plan

        plans = Plan.objects.filter(is_deleted=False).order_by('price')
        data = [SubscriptionBuilder.get_plan_data(str(p.unique_id)) for p in plans]

        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_services'])
    def get_subscriptions(self, info: Info, filtering: Optional[SubscriptionFilteringInput] = None) -> ListResponse[SubscriptionObject]:
        from care_subscriptions.models import Subscription

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.user_id:
                filters &= Q(user__pk=filtering.user_id)
            if filtering.plan_id:
                filters &= Q(plan__unique_id=filtering.plan_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Subscription,
            filters=filters,
            builder_function=SubscriptionBuilder.get_subscription_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def my_subscription(self, info: Info) -> SingleResponse[SubscriptionObject]:
        from care_subscriptions.models import Subscription

        auth = info.context.auth
        sub = Subscription.objects.filter(
            user__pk=auth.user_id,
            is_deleted=False,
            status='ACTIVE',
        ).order_by('-created_at').first()

        if not sub:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        data = SubscriptionBuilder.get_subscription_data(str(sub.unique_id))
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
