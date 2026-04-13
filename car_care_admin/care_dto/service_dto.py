import strawberry
from typing import Optional
from care_dto.enums import ServiceCategory
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class ServiceRecordObject:
    unique_id: str
    vehicle_id: Optional[str] = None
    garage_id: Optional[str] = None
    service_name: str = ''
    service_name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    cost: float = 0
    mileage_at_service: Optional[int] = None
    service_date: Optional[str] = None
    receipt_url: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class ServiceRecordInput:
    unique_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    garage_id: Optional[str] = None
    service_name: str = ''
    service_name_en: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    cost: float = 0
    mileage_at_service: Optional[int] = None
    service_date: Optional[str] = None
    receipt_url: Optional[str] = None


@strawberry.input
class ServiceRecordFilteringInput(BaseFilteringInput):
    vehicle_id: Optional[str] = None
    garage_id: Optional[str] = None
    category: Optional[ServiceCategory] = None
