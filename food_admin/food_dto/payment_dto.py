import strawberry
from typing import Optional
from food_dto.enums import PaymentStatus, PaymentMethod
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class PaymentObject:
    unique_id: str
    order_id: str
    amount: float
    method: str
    status: str
    transaction_id: str
    paid_at: Optional[str] = None
    created_at: str

@strawberry.input
class PaymentInput:
    order_id: str
    amount: float
    method: PaymentMethod

@strawberry.input
class PaymentFilteringInput(BaseFilteringInput):
    order_id: Optional[str] = None
    status: Optional[PaymentStatus] = None
    method: Optional[PaymentMethod] = None
