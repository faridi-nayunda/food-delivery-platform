import strawberry
from typing import List, Optional
from food_dto.enums import MenuItemStatus
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class MenuItemObject:
    unique_id: str
    category_id: str
    restaurant_id: str
    name: str
    description: str
    price: float
    image: Optional[str] = None
    status: str
    is_popular: bool
    prep_time: int
    is_active: bool

@strawberry.input
class MenuItemInput:
    unique_id: Optional[str] = None
    category_id: str
    restaurant_id: str
    name: str
    description: Optional[str] = None
    price: float
    image: Optional[str] = None
    status: MenuItemStatus
    is_popular: bool = False
    prep_time: int = 15

@strawberry.type
class MenuCategoryObject:
    unique_id: str
    restaurant_id: str
    name: str
    description: str
    sort_order: int
    is_active: bool
    items: List[MenuItemObject]

@strawberry.input
class MenuCategoryInput:
    unique_id: Optional[str] = None
    restaurant_id: str
    name: str
    description: Optional[str] = None
    sort_order: int = 0

@strawberry.input
class MenuFilteringInput(BaseFilteringInput):
    restaurant_id: Optional[str] = None
    category_id: Optional[str] = None
    status: Optional[MenuItemStatus] = None
    is_popular: Optional[bool] = None
