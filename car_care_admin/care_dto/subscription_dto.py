import strawberry
from typing import List, Optional
from care_dto.enums import PlanInterval, SubscriptionStatus
from care_mixins.base_filtering import BaseFilteringInput


# -- Plan ---------------------------------------------------------------------

@strawberry.type
class PlanObject:
    unique_id: str
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    price: float = 0
    interval: Optional[str] = None
    features: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class PlanInput:
    unique_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    price: float = 0
    interval: Optional[str] = None
    features: Optional[str] = None


# -- Subscription -------------------------------------------------------------

@strawberry.type
class SubscriptionObject:
    unique_id: str
    user_id: Optional[str] = None
    plan_id: Optional[str] = None
    status: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    auto_renew: bool = True
    is_active: bool = True
    created_at: Optional[str] = None
    plan: Optional[PlanObject] = None


@strawberry.input
class SubscriptionInput:
    plan_id: str = ''
    auto_renew: Optional[bool] = None


@strawberry.input
class SubscriptionFilteringInput(BaseFilteringInput):
    user_id: Optional[str] = None
    plan_id: Optional[str] = None
    status: Optional[SubscriptionStatus] = None
