import strawberry
from typing import Optional
from care_dto.enums import RequestStatus, RequestUrgency
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class ServiceRequestObject:
    unique_id: str
    requester_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    description: str = ''
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    urgency: Optional[str] = None
    status: Optional[str] = None
    scheduled_date: Optional[str] = None
    estimated_cost: Optional[float] = None
    actual_cost: Optional[float] = None
    notes: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class ServiceRequestInput:
    unique_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    description: str = ''
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    urgency: Optional[str] = None
    scheduled_date: Optional[str] = None
    estimated_cost: Optional[float] = None
    notes: Optional[str] = None


@strawberry.input
class ServiceRequestFilteringInput(BaseFilteringInput):
    requester_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    status: Optional[RequestStatus] = None
    urgency: Optional[RequestUrgency] = None
