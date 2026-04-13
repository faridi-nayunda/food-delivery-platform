import strawberry
from typing import Optional
from care_dto.enums import VehicleStatus, FuelType, Transmission
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class VehicleObject:
    unique_id: str
    owner_id: Optional[str] = None
    make: str = ''
    model: str = ''
    year: int = 0
    plate_number: str = ''
    mileage: Optional[int] = None
    fuel_type: Optional[str] = None
    color: Optional[str] = None
    engine_size: Optional[str] = None
    transmission: Optional[str] = None
    image_url: Optional[str] = None
    status: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class VehicleInput:
    unique_id: Optional[str] = None
    make: str = ''
    model: str = ''
    year: int = 0
    plate_number: str = ''
    mileage: Optional[int] = None
    fuel_type: Optional[str] = None
    color: Optional[str] = None
    engine_size: Optional[str] = None
    transmission: Optional[str] = None
    image_url: Optional[str] = None
    status: Optional[str] = None


@strawberry.input
class VehicleFilteringInput(BaseFilteringInput):
    owner_id: Optional[str] = None
    status: Optional[VehicleStatus] = None
    fuel_type: Optional[FuelType] = None
    make: Optional[str] = None
