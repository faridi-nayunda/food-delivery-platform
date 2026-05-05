import strawberry
from typing import Optional
from food_dto.enums import CourierStatus, DeliveryStatus
from food_dto.account_dto import UserObject
from food_dto.order_dto import OrderObject
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class CourierProfileObject:
    unique_id: str
    user: Optional[UserObject] = None
    vehicle_type: str
    license_number: str
    status: str
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    total_deliveries: int
    rating: float
    is_active: bool

@strawberry.input
class CourierProfileInput:
    vehicle_type: str
    license_number: Optional[str] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None

@strawberry.type
class DeliveryAssignmentObject:
    unique_id: str
    order: Optional[OrderObject] = None
    courier: Optional[CourierProfileObject] = None
    status: str
    picked_up_at: Optional[str] = None
    delivered_at: Optional[str] = None
    created_at: str

@strawberry.input
class DeliveryAssignmentFilteringInput(BaseFilteringInput):
    courier_id: Optional[str] = None
    order_id: Optional[str] = None
    status: Optional[DeliveryStatus] = None
