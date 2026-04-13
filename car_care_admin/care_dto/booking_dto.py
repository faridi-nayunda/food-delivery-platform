import strawberry
from typing import Optional
from care_dto.enums import BookingStatus
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class BookingObject:
    unique_id: str
    user_id: Optional[str] = None
    garage_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    service_id: Optional[str] = None
    date: Optional[str] = None
    time_slot: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    total_amount: Optional[float] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class BookingInput:
    unique_id: Optional[str] = None
    user_id: Optional[str] = None
    garage_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    service_id: Optional[str] = None
    date: Optional[str] = None
    time_slot: Optional[str] = None
    notes: Optional[str] = None
    total_amount: Optional[float] = None
    status: Optional[str] = None


@strawberry.input
class BookingFilteringInput(BaseFilteringInput):
    user_id: Optional[str] = None
    garage_id: Optional[str] = None
    status: Optional[BookingStatus] = None
