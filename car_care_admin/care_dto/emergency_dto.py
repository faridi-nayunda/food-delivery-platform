import strawberry
from typing import Optional
from care_dto.enums import EmergencyType, EmergencyStatus
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class EmergencyRequestObject:
    unique_id: str
    user_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    emergency_type: Optional[str] = None
    description: Optional[str] = None
    latitude: float = 0
    longitude: float = 0
    address: Optional[str] = None
    status: Optional[str] = None
    responder_id: Optional[str] = None
    resolved_at: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class EmergencyRequestInput:
    unique_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    emergency_type: Optional[str] = None
    description: Optional[str] = None
    latitude: float = 0
    longitude: float = 0
    address: Optional[str] = None


@strawberry.input
class EmergencyFilteringInput(BaseFilteringInput):
    user_id: Optional[str] = None
    status: Optional[EmergencyStatus] = None
    emergency_type: Optional[EmergencyType] = None
