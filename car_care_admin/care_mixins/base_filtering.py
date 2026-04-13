import strawberry
from typing import Optional
from datetime import datetime
from care_dto.enums import TimeRange


@strawberry.input
class BaseFilteringInput:
    page_number: int = 1
    page_size:   int = 50
    search_term: Optional[str]        = None
    is_active:   Optional[bool]       = None
    unique_id:   Optional[str]        = None
    time_range:  Optional[TimeRange]  = None
    time_from:   Optional[datetime]   = None
    time_to:     Optional[datetime]   = None
