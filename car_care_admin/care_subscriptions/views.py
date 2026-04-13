import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.subscription_dto import PlanObject, SubscriptionObject, PlanInput, SubscriptionInput
from care_dto_builder.subscription_builder import SubscriptionBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def create_plan(self, info: Info, input: PlanInput) -> SingleResponse[PlanObject]:
        from care_subscriptions.models import Plan

        plan = Plan.objects.create(
            name=input.name,
            name_en=input.name_en,
            description=input.description,
            price=input.price,
            interval=input.interval or 'MONTHLY',
            features=input.features,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SubscriptionBuilder.get_plan_data(str(plan.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def update_plan(self, info: Info, input: PlanInput) -> SingleResponse[PlanObject]:
        from care_subscriptions.models import Plan

        plan = Plan.objects.filter(unique_id=input.unique_id, is_deleted=False).first()
        if not plan:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            plan.name = input.name
        if input.name_en is not None:
            plan.name_en = input.name_en
        if input.description is not None:
            plan.description = input.description
        if input.price is not None:
            plan.price = input.price
        if input.interval is not None:
            plan.interval = input.interval
        if input.features is not None:
            plan.features = input.features

        plan.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SubscriptionBuilder.get_plan_data(str(plan.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def subscribe(self, info: Info, input: SubscriptionInput) -> SingleResponse[SubscriptionObject]:
        from care_subscriptions.models import Plan, Subscription
        from django.contrib.auth.models import User
        from django.utils import timezone
        from dateutil.relativedelta import relativedelta

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        plan = Plan.objects.filter(unique_id=input.plan_id, is_deleted=False).first()
        if not plan:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        now = timezone.now()
        if plan.interval == 'MONTHLY':
            end_date = now + relativedelta(months=1)
        elif plan.interval == 'QUARTERLY':
            end_date = now + relativedelta(months=3)
        else:
            end_date = now + relativedelta(years=1)

        subscription = Subscription.objects.create(
            user=user,
            plan=plan,
            start_date=now,
            end_date=end_date,
            auto_renew=input.auto_renew if input.auto_renew is not None else True,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SubscriptionBuilder.get_subscription_data(str(subscription.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def cancel_subscription(self, info: Info, unique_id: str) -> SingleResponse[SubscriptionObject]:
        from care_subscriptions.models import Subscription

        auth = info.context.auth
        subscription = Subscription.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not subscription:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        subscription.status = 'CANCELLED'
        subscription.auto_renew = False
        subscription.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SubscriptionBuilder.get_subscription_data(str(subscription.unique_id)),
        )
