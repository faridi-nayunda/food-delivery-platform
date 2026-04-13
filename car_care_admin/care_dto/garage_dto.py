import strawberry
from typing import List, Optional
from care_dto.enums import GarageType, GarageStatus, ServiceCategory, DayOfWeek
from care_mixins.base_filtering import BaseFilteringInput


# -- Garage -------------------------------------------------------------------

@strawberry.type
class GarageObject:
    unique_id: str
    owner_id: Optional[str] = None
    name: str = ''
    description: Optional[str] = None
    garage_type: Optional[str] = None
    phone: str = ''
    email: Optional[str] = None
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    rating: float = 0
    review_count: int = 0
    is_verified: bool = False
    cover_image_url: Optional[str] = None
    logo_url: Optional[str] = None
    status: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None
    services: Optional[List['GarageServiceObject']] = None
    hours: Optional[List['GarageHoursObject']] = None


@strawberry.input
class GarageInput:
    unique_id: Optional[str] = None
    name: str = ''
    description: Optional[str] = None
    garage_type: Optional[str] = None
    phone: str = ''
    email: Optional[str] = None
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cover_image_url: Optional[str] = None
    logo_url: Optional[str] = None
    status: Optional[str] = None


@strawberry.input
class GarageFilteringInput(BaseFilteringInput):
    owner_id: Optional[str] = None
    garage_type: Optional[GarageType] = None
    status: Optional[GarageStatus] = None
    city: Optional[str] = None
    region: Optional[str] = None
    is_verified: Optional[bool] = None


# -- Garage Service -----------------------------------------------------------

@strawberry.type
class GarageServiceObject:
    unique_id: str
    garage_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    base_price: float = 0
    estimated_minutes: Optional[int] = None
    is_active: bool = True


@strawberry.input
class GarageServiceInput:
    unique_id: Optional[str] = None
    garage_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    base_price: float = 0
    estimated_minutes: Optional[int] = None


# -- Garage Hours -------------------------------------------------------------

@strawberry.type
class GarageHoursObject:
    unique_id: str
    garage_id: Optional[str] = None
    day_of_week: str = ''
    open_time: str = ''
    close_time: str = ''
    is_closed: bool = False


@strawberry.input
class GarageHoursInput:
    garage_id: Optional[str] = None
    day_of_week: str = ''
    open_time: str = ''
    close_time: str = ''
    is_closed: bool = False


# -- Garage Branch ------------------------------------------------------------

@strawberry.type
class GarageBranchObject:
    unique_id: str
    garage_id: Optional[str] = None
    name: str = ''
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    is_active: bool = True


@strawberry.input
class GarageBranchInput:
    unique_id: Optional[str] = None
    garage_id: Optional[str] = None
    name: str = ''
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None


# -- Staff --------------------------------------------------------------------

@strawberry.type
class StaffObject:
    unique_id: str
    garage_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    role: str = ''
    specialties: Optional[str] = None
    is_active: bool = True
    joined_at: Optional[str] = None


@strawberry.input
class StaffInput:
    unique_id: Optional[str] = None
    garage_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    role: str = ''
    specialties: Optional[str] = None


# -- Garage Customer ----------------------------------------------------------

@strawberry.type
class GarageCustomerObject:
    unique_id: str
    garage_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    total_spent: float = 0
    visit_count: int = 0
    last_visit: Optional[str] = None
    notes: Optional[str] = None


@strawberry.input
class GarageCustomerInput:
    unique_id: Optional[str] = None
    garage_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    notes: Optional[str] = None
