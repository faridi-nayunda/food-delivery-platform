import strawberry
from typing import List, Optional
from care_mixins.base_filtering import BaseFilteringInput


# -- Garage Object ------------------------------------------------------------

@strawberry.type
class GarageServiceObject:
    unique_id: str
    garage_unique_id: str
    name: str
    name_en: Optional[str] = None
    category: str = 'GENERAL'
    description: Optional[str] = None
    base_price: float = 0
    estimated_minutes: int = 60
    is_active: bool = True


@strawberry.type
class GarageHoursObject:
    unique_id: str
    garage_unique_id: str
    day_of_week: str
    open_time: str = '08:00'
    close_time: str = '17:00'
    is_closed: bool = False
    is_active: bool = True


@strawberry.type
class GarageBranchObject:
    unique_id: str
    garage_unique_id: str
    name: str
    address: str
    city: str
    region: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    is_active: bool = True


@strawberry.type
class StaffObject:
    unique_id: str
    garage_unique_id: str
    name: str
    phone: Optional[str] = None
    role: Optional[str] = None
    specialties: Optional[List[str]] = None
    is_active: bool = True


@strawberry.type
class GarageCustomerObject:
    unique_id: str
    garage_unique_id: str
    user_unique_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    notes: Optional[str] = None
    is_active: bool = True


@strawberry.type
class GarageObject:
    unique_id: str
    owner_unique_id: str
    owner_name: str
    name: str
    description: Optional[str] = None
    type: str = 'WORKSHOP'
    status: str = 'PENDING_VERIFICATION'
    phone: str = ''
    email: Optional[str] = None
    address: str = ''
    city: str = ''
    region: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cover_image_url: Optional[str] = None
    rating: float = 0
    review_count: int = 0
    is_verified: bool = False
    is_active: bool = True
    services: Optional[List[GarageServiceObject]] = None
    hours: Optional[List[GarageHoursObject]] = None
    branches: Optional[List[GarageBranchObject]] = None
    staff: Optional[List[StaffObject]] = None


# -- Garage Inputs ------------------------------------------------------------

@strawberry.input
class GarageInput:
    unique_id: Optional[str] = None
    name: str = ''
    description: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    phone: str = ''
    email: Optional[str] = None
    address: str = ''
    city: str = ''
    region: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cover_image_url: Optional[str] = None


@strawberry.input
class GarageServiceInput:
    unique_id: Optional[str] = None
    garage_id: str = ''
    name: str = ''
    name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[float] = 0
    estimated_minutes: Optional[int] = 60


@strawberry.input
class GarageHoursInput:
    day_of_week: str = ''
    open_time: str = '08:00'
    close_time: str = '17:00'
    is_closed: bool = False


@strawberry.input
class SetGarageHoursInput:
    garage_id: str = ''
    hours: List[GarageHoursInput] = strawberry.field(default_factory=list)


@strawberry.input
class GarageBranchInput:
    unique_id: Optional[str] = None
    garage_id: str = ''
    name: str = ''
    address: str = ''
    city: str = ''
    region: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None


@strawberry.input
class StaffInput:
    unique_id: Optional[str] = None
    garage_id: str = ''
    name: str = ''
    phone: Optional[str] = None
    role: Optional[str] = None
    specialties: Optional[List[str]] = None


@strawberry.input
class GarageCustomerInput:
    unique_id: Optional[str] = None
    garage_id: str = ''
    user_id: Optional[str] = None
    name: str = ''
    phone: str = ''
    notes: Optional[str] = None


# -- Filtering Inputs ---------------------------------------------------------

@strawberry.input
class GarageFilteringInput(BaseFilteringInput):
    status: Optional[str] = None
    type: Optional[str] = None
    city: Optional[str] = None
    is_verified: Optional[bool] = None


@strawberry.input
class GarageCustomerFilteringInput(BaseFilteringInput):
    pass
