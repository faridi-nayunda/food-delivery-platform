import strawberry
from typing import List, Optional
from care_dto.enums import GarageStatus, YardVehicleStatus, InquiryStatus, FuelType, Transmission
from care_mixins.base_filtering import BaseFilteringInput


# -- Yard ---------------------------------------------------------------------

@strawberry.type
class YardObject:
    unique_id: str
    owner_id: Optional[str] = None
    name: str = ''
    description: Optional[str] = None
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: str = ''
    email: Optional[str] = None
    is_verified: bool = False
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    rating: float = 0
    review_count: int = 0
    status: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class YardInput:
    unique_id: Optional[str] = None
    name: str = ''
    description: Optional[str] = None
    address: str = ''
    city: str = ''
    region: str = ''
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone: str = ''
    email: Optional[str] = None
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    status: Optional[str] = None


@strawberry.input
class YardFilteringInput(BaseFilteringInput):
    owner_id: Optional[str] = None
    status: Optional[GarageStatus] = None
    city: Optional[str] = None
    region: Optional[str] = None
    is_verified: Optional[bool] = None


# -- Yard Vehicle -------------------------------------------------------------

@strawberry.type
class YardVehicleObject:
    unique_id: str
    yard_id: Optional[str] = None
    make: str = ''
    model: str = ''
    year: int = 0
    plate_number: Optional[str] = None
    price: float = 0
    mileage: Optional[int] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    color: Optional[str] = None
    engine_size: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    views: int = 0
    image_urls: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class YardVehicleInput:
    unique_id: Optional[str] = None
    yard_id: Optional[str] = None
    make: str = ''
    model: str = ''
    year: int = 0
    plate_number: Optional[str] = None
    price: float = 0
    mileage: Optional[int] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    color: Optional[str] = None
    engine_size: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    image_urls: Optional[str] = None


@strawberry.input
class YardVehicleFilteringInput(BaseFilteringInput):
    yard_id: Optional[str] = None
    status: Optional[YardVehicleStatus] = None
    make: Optional[str] = None
    fuel_type: Optional[FuelType] = None


# -- Buyer Inquiry ------------------------------------------------------------

@strawberry.type
class BuyerInquiryObject:
    unique_id: str
    yard_id: Optional[str] = None
    yard_vehicle_id: Optional[str] = None
    buyer_name: str = ''
    buyer_phone: str = ''
    message: str = ''
    status: Optional[str] = None
    response: Optional[str] = None
    responded_at: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class BuyerInquiryInput:
    unique_id: Optional[str] = None
    yard_id: Optional[str] = None
    yard_vehicle_id: Optional[str] = None
    buyer_name: str = ''
    buyer_phone: str = ''
    message: str = ''


@strawberry.input
class BuyerInquiryFilteringInput(BaseFilteringInput):
    yard_id: Optional[str] = None
    status: Optional[InquiryStatus] = None


# -- Sale ---------------------------------------------------------------------

@strawberry.type
class SaleObject:
    unique_id: str
    yard_id: Optional[str] = None
    yard_vehicle_id: Optional[str] = None
    buyer_name: str = ''
    buyer_phone: str = ''
    sale_price: float = 0
    sale_date: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class SaleInput:
    yard_id: Optional[str] = None
    yard_vehicle_id: Optional[str] = None
    buyer_name: str = ''
    buyer_phone: str = ''
    sale_price: float = 0
    sale_date: Optional[str] = None
    notes: Optional[str] = None
