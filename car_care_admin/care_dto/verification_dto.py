import strawberry
from typing import Optional
from care_dto.enums import VerificationStatus
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class VerificationRequestObject:
    unique_id: str
    requester_id: Optional[str] = None
    entity_type: str = ''
    entity_id: str = ''
    document_urls: Optional[str] = None
    status: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[str] = None
    rejection_reason: Optional[str] = None
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class VerificationRequestInput:
    unique_id: Optional[str] = None
    entity_type: str = ''
    entity_id: str = ''
    document_urls: Optional[str] = None


@strawberry.input
class VerificationFilteringInput(BaseFilteringInput):
    requester_id: Optional[str] = None
    entity_type: Optional[str] = None
    status: Optional[VerificationStatus] = None
