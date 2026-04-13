import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class FuelLogObject:
    unique_id: str
    vehicle_id: Optional[str] = None
    liters: float = 0
    cost_per_liter: float = 0
    total_cost: float = 0
    mileage: int = 0
    station: Optional[str] = None
    date: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class FuelLogInput:
    unique_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    liters: float = 0
    cost_per_liter: float = 0
    total_cost: float = 0
    mileage: int = 0
    station: Optional[str] = None
    date: Optional[str] = None
    notes: Optional[str] = None


@strawberry.input
class FuelLogFilteringInput(BaseFilteringInput):
    vehicle_id: Optional[str] = None


@strawberry.type
class FuelStatsObject:
    total_liters: float = 0
    total_cost: float = 0
    avg_cost_per_liter: float = 0
    avg_km_per_liter: float = 0
    log_count: int = 0
