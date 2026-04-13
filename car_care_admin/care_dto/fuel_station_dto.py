import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class FuelStationObject:
    unique_id: str
    name: str = ''
    brand: Optional[str] = None
    address: str = ''
    city: str = ''
    latitude: float = 0
    longitude: float = 0
    has_diesel: bool = True
    has_petrol: bool = True
    has_ev: bool = False
    price_per_liter: Optional[float] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class FuelStationInput:
    unique_id: Optional[str] = None
    name: str = ''
    brand: Optional[str] = None
    address: str = ''
    city: str = ''
    latitude: float = 0
    longitude: float = 0
    has_diesel: Optional[bool] = None
    has_petrol: Optional[bool] = None
    has_ev: Optional[bool] = None
    price_per_liter: Optional[float] = None


@strawberry.input
class FuelStationFilteringInput(BaseFilteringInput):
    city: Optional[str] = None
    has_diesel: Optional[bool] = None
    has_petrol: Optional[bool] = None
    has_ev: Optional[bool] = None
