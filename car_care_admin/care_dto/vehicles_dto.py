import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


# -- Vehicle Object -----------------------------------------------------------

@strawberry.type
class VehicleObject:
    unique_id: str
    owner_unique_id: str
    owner_name: str
    make: str
    model: str
    year: int
    plate_number: str
    color: Optional[str] = None
    mileage: int = 0
    vin: Optional[str] = None
    engine_size: Optional[str] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    image_url: Optional[str] = None
    status: str = 'ACTIVE'
    is_active: bool = True


# -- Vehicle Input ------------------------------------------------------------

@strawberry.input
class VehicleInput:
    unique_id: Optional[str] = None
    make: str = ''
    model: str = ''
    year: int = 2024
    plate_number: str = ''
    color: Optional[str] = None
    mileage: Optional[int] = 0
    vin: Optional[str] = None
    engine_size: Optional[str] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    image_url: Optional[str] = None
    status: Optional[str] = None


# -- Vehicle Filtering Input --------------------------------------------------

@strawberry.input
class VehicleFilteringInput(BaseFilteringInput):
    status: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
