import strawberry
from typing import Optional
from care_dto.enums import NotificationType
from care_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class NotificationObject:
    unique_id: str
    user_id: Optional[str] = None
    notification_type: Optional[str] = None
    title: str = ''
    message: str = ''
    data: Optional[str] = None
    is_read: bool = False
    created_at: Optional[str] = None


@strawberry.input
class NotificationFilteringInput(BaseFilteringInput):
    user_id: Optional[str] = None
    notification_type: Optional[NotificationType] = None
    is_read: Optional[bool] = None
