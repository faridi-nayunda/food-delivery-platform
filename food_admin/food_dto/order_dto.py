import strawberry
from typing import List, Optional
from food_dto.enums import OrderStatus
from food_dto.account_dto import UserObject
from food_dto.restaurant_dto import RestaurantObject
from food_dto.menu_dto import MenuItemObject
from food_mixins.base_filtering import BaseFilteringInput
from datetime import datetime


@strawberry.type
class OrderItemObject:
    unique_id: str
    menu_item: Optional[MenuItemObject] = None
    quantity: int
    unit_price: float
    total_price: float
    notes: str

@strawberry.input
class OrderItemInput:
    menu_item_id: str
    quantity: int
    notes: Optional[str] = None

@strawberry.type
class OrderStatusHistoryObject:
    unique_id: str
    status: str
    note: str
    changed_by: Optional[UserObject] = None
    created_at: str

@strawberry.type
class OrderObject:
    unique_id: str
    customer: Optional[UserObject] = None
    restaurant: Optional[RestaurantObject] = None
    status: str
    order_number: str
    subtotal: float
    delivery_fee: float
    total: float
    delivery_address: str
    delivery_lat: Optional[float] = None
    delivery_lng: Optional[float] = None
    notes: str
    estimated_delivery: Optional[str] = None
    created_at: str
    items: List[OrderItemObject]
    history: List[OrderStatusHistoryObject]

@strawberry.input
class OrderInput:
    restaurant_id: str
    items: List[OrderItemInput]
    delivery_address: str
    delivery_lat: Optional[float] = None
    delivery_lng: Optional[float] = None
    notes: Optional[str] = None

@strawberry.input
class OrderFilteringInput(BaseFilteringInput):
    restaurant_id: Optional[str] = None
    customer_id: Optional[str] = None
    status: Optional[OrderStatus] = None
