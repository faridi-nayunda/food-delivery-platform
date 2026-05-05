import strawberry
from typing import Optional
from food_dto.account_dto import UserObject
from food_dto.restaurant_dto import RestaurantObject
from food_dto.order_dto import OrderObject
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class ReviewObject:
    unique_id: str
    order: Optional[OrderObject] = None
    customer: Optional[UserObject] = None
    restaurant: Optional[RestaurantObject] = None
    rating: int
    comment: str
    created_at: str
    is_active: bool

@strawberry.input
class ReviewInput:
    order_id: str
    rating: int
    comment: Optional[str] = None

@strawberry.input
class ReviewFilteringInput(BaseFilteringInput):
    restaurant_id: Optional[str] = None
    customer_id: Optional[str] = None
    min_rating: Optional[int] = None
