import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class MaintenanceScheduleObject:
    unique_id: str
    vehicle_id: Optional[str] = None
    service_name: str = ''
    service_name_en: Optional[str] = None
    km_interval: int = 0
    month_interval: int = 0
    last_service_date: Optional[str] = None
    last_service_mileage: Optional[int] = None
    next_due_date: Optional[str] = None
    next_due_mileage: Optional[int] = None
    is_overdue: bool = False
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class MaintenanceScheduleInput:
    unique_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    service_name: str = ''
    service_name_en: Optional[str] = None
    km_interval: int = 0
    month_interval: int = 0
    last_service_date: Optional[str] = None
    last_service_mileage: Optional[int] = None
    next_due_date: Optional[str] = None
    next_due_mileage: Optional[int] = None


@strawberry.input
class MaintenanceFilteringInput(BaseFilteringInput):
    vehicle_id: Optional[str] = None
    is_overdue: Optional[bool] = None
