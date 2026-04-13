import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class MechanicProfileObject:
    unique_id: str
    user_id: Optional[str] = None
    bio: Optional[str] = None
    experience_years: Optional[int] = None
    specialties: Optional[str] = None
    service_regions: Optional[str] = None
    has_workshop: bool = False
    workshop_address: Optional[str] = None
    comes_to_home: bool = True
    hourly_rate: Optional[float] = None
    is_available: bool = True
    is_verified: bool = False
    rating: float = 0
    review_count: int = 0
    cover_image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class MechanicProfileInput:
    unique_id: Optional[str] = None
    bio: Optional[str] = None
    experience_years: Optional[int] = None
    specialties: Optional[str] = None
    service_regions: Optional[str] = None
    has_workshop: Optional[bool] = None
    workshop_address: Optional[str] = None
    comes_to_home: Optional[bool] = None
    hourly_rate: Optional[float] = None
    is_available: Optional[bool] = None
    cover_image_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


@strawberry.input
class MechanicFilteringInput(BaseFilteringInput):
    is_available: Optional[bool] = None
    is_verified: Optional[bool] = None
    has_workshop: Optional[bool] = None
    city: Optional[str] = None
