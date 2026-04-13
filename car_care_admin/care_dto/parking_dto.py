import strawberry
from typing import Optional
from care_dto.enums import ParkingType, ReservationStatus
from care_mixins.base_filtering import BaseFilteringInput


# -- Parking Spot -------------------------------------------------------------

@strawberry.type
class ParkingSpotObject:
    unique_id: str
    name: str = ''
    address: str = ''
    city: str = ''
    latitude: float = 0
    longitude: float = 0
    capacity: int = 0
    available_spots: int = 0
    price_per_hour: float = 0
    parking_type: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class ParkingSpotInput:
    unique_id: Optional[str] = None
    name: str = ''
    address: str = ''
    city: str = ''
    latitude: float = 0
    longitude: float = 0
    capacity: int = 0
    available_spots: int = 0
    price_per_hour: float = 0
    parking_type: Optional[str] = None


@strawberry.input
class ParkingFilteringInput(BaseFilteringInput):
    city: Optional[str] = None
    parking_type: Optional[ParkingType] = None


# -- Parking Reservation ------------------------------------------------------

@strawberry.type
class ParkingReservationObject:
    unique_id: str
    user_id: Optional[str] = None
    parking_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    status: Optional[str] = None
    total_cost: Optional[float] = None
    created_at: Optional[str] = None


@strawberry.input
class ParkingReservationInput:
    unique_id: Optional[str] = None
    parking_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None


@strawberry.input
class ReservationFilteringInput(BaseFilteringInput):
    user_id: Optional[str] = None
    parking_id: Optional[str] = None
    status: Optional[ReservationStatus] = None
