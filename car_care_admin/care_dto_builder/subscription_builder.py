from care_dto.subscription_dto import PlanObject, SubscriptionObject


class SubscriptionBuilder:

    @staticmethod
    def get_plan_data(unique_id: str):
        from care_subscriptions.models import Plan
        p = Plan.objects.filter(unique_id=unique_id).first()
        if not p:
            return None
        return PlanObject(
            unique_id=str(p.unique_id),
            name=p.name,
            name_en=p.name_en,
            description=p.description,
            price=p.price,
            interval=p.interval,
            features=p.features,
            is_active=p.is_active,
            created_at=str(p.created_at) if p.created_at else None,
        )

    @staticmethod
    def get_subscription_data(unique_id: str):
        from care_subscriptions.models import Subscription
        s = Subscription.objects.filter(unique_id=unique_id).select_related(
            'user', 'plan',
        ).first()
        if not s:
            return None

        plan_obj = None
        if s.plan:
            plan_obj = PlanObject(
                unique_id=str(s.plan.unique_id),
                name=s.plan.name,
                name_en=s.plan.name_en,
                description=s.plan.description,
                price=s.plan.price,
                interval=s.plan.interval,
                features=s.plan.features,
                is_active=s.plan.is_active,
                created_at=str(s.plan.created_at) if s.plan.created_at else None,
            )

        return SubscriptionObject(
            unique_id=str(s.unique_id),
            user_id=str(s.user_id),
            plan_id=str(s.plan.unique_id) if s.plan else None,
            status=s.status,
            start_date=str(s.start_date) if s.start_date else None,
            end_date=str(s.end_date) if s.end_date else None,
            auto_renew=s.auto_renew,
            is_active=s.is_active,
            created_at=str(s.created_at) if s.created_at else None,
            plan=plan_obj,
        )
