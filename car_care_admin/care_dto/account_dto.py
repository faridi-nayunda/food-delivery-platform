import strawberry
from typing import List, Optional
from care_dto.uaa_dto import RoleObject
from care_dto.enums import UserProfileType
from care_mixins.base_filtering import BaseFilteringInput


# -- User Profile -------------------------------------------------------------

@strawberry.type
class UserObject:
    unique_id: str
    first_name: str
    last_name: str
    email: str
    profile_type: Optional[str] = None
    photo: Optional[str] = None
    is_active: bool = True
    is_verified: bool = False
    role: Optional[RoleObject] = None
    permissions: Optional[List[str]] = None


@strawberry.input
class UserInput:
    unique_id: Optional[str] = None
    first_name: str
    last_name: str
    email: str
    password: Optional[str] = None
    profile_type: Optional[str] = None
    photo: Optional[str] = None


@strawberry.input
class ChangePasswordInput:
    old_password: str
    new_password: str


@strawberry.input
class ResetPasswordInput:
    token: str
    new_password: str


@strawberry.input
class ForgotPasswordInput:
    email: str


@strawberry.input
class UserFilteringInput(BaseFilteringInput):
    unique_id: Optional[str] = None
    profile_type: Optional[UserProfileType] = None
    role_name:    Optional[str]             = None
