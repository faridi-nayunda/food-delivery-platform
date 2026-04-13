import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class ReviewObject:
    unique_id: str
    reviewer_id: Optional[str] = None
    garage_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    yard_id: Optional[str] = None
    rating: int = 0
    comment: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class ReviewInput:
    unique_id: Optional[str] = None
    garage_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    yard_id: Optional[str] = None
    rating: int = 0
    comment: Optional[str] = None


@strawberry.input
class ReviewFilteringInput(BaseFilteringInput):
    garage_id: Optional[str] = None
    mechanic_id: Optional[str] = None
    yard_id: Optional[str] = None
    rating: Optional[int] = None
