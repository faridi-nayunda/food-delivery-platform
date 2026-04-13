import strawberry
from typing import List, Optional
from care_dto.enums import JobStatus
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class JobUpdateObject:
    unique_id: str
    job_id: Optional[str] = None
    status: Optional[str] = None
    note: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.type
class JobObject:
    unique_id: str
    booking_id: Optional[str] = None
    garage_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    service_id: Optional[str] = None
    status: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None
    updates: Optional[List[JobUpdateObject]] = None


@strawberry.input
class JobInput:
    unique_id: Optional[str] = None
    booking_id: Optional[str] = None
    garage_id: Optional[str] = None
    vehicle_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    service_id: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    notes: Optional[str] = None
    status: Optional[str] = None


@strawberry.input
class JobUpdateInput:
    job_id: str
    status: Optional[str] = None
    note: Optional[str] = None


@strawberry.input
class JobFilteringInput(BaseFilteringInput):
    garage_id: Optional[str] = None
    status: Optional[JobStatus] = None
    vehicle_id: Optional[str] = None
