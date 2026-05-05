import strawberry
from typing import List, Optional
from food_dto.enums import RestaurantStatus, RestaurantCategory, DayOfWeek
from food_dto.account_dto import UserObject
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class RestaurantOperatingHoursObject:
    unique_id: str
    day: str
    open_time: str
    close_time: str
    is_closed: bool

@strawberry.input
class RestaurantOperatingHoursInput:
    unique_id: Optional[str] = None
    day: DayOfWeek
    open_time: str
    close_time: str
    is_closed: bool = False

@strawberry.type
class RestaurantObject:
    unique_id: str
    owner: Optional[UserObject] = None
    name: str
    slug: str
    description: str
    category: str
    status: str
    logo: str
    cover_image: str
    address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: str
    email: str
    delivery_fee: float
    min_order: float
    avg_prep_time: int
    rating: float
    total_reviews: int
    is_featured: bool
    is_active: bool
    operating_hours: List[RestaurantOperatingHoursObject]

@strawberry.input
class RestaurantInput:
    unique_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    category: RestaurantCategory
    logo: Optional[str] = None
    cover_image: Optional[str] = None
    address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    delivery_fee: Optional[float] = None
    min_order: Optional[float] = None
    avg_prep_time: Optional[int] = None

@strawberry.input
class RestaurantFilteringInput(BaseFilteringInput):
    owner_id: Optional[str] = None
    category: Optional[RestaurantCategory] = None
    status: Optional[RestaurantStatus] = None
    is_featured: Optional[bool] = None
