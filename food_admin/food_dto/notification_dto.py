import strawberry
from typing import Optional
from food_dto.account_dto import UserObject
from food_mixins.base_filtering import BaseFilteringInput


@strawberry.type
class NotificationObject:
    unique_id: str
    user: Optional[UserObject] = None
    title: str
    message: str
    is_read: bool
    meta_data: Optional[str] = None
    created_at: str

@strawberry.input
class NotificationFilteringInput(BaseFilteringInput):
    is_read: Optional[bool] = None
