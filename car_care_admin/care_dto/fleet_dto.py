import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


# -- Driver -------------------------------------------------------------------

@strawberry.type
class DriverObject:
    unique_id: str
    owner_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    license_number: Optional[str] = None
    license_expiry: Optional[str] = None
    is_active: bool = True
    avatar_url: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class DriverInput:
    unique_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    license_number: Optional[str] = None
    license_expiry: Optional[str] = None
    avatar_url: Optional[str] = None


@strawberry.input
class DriverFilteringInput(BaseFilteringInput):
    owner_id: Optional[str] = None


# -- Driver Assignment --------------------------------------------------------

@strawberry.type
class DriverAssignmentObject:
    unique_id: str
    driver_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class DriverAssignmentInput:
    driver_id: str = ''
    vehicle_id: str = ''
    start_date: Optional[str] = None
