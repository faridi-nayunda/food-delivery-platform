import strawberry
from typing import List, Optional
from food_mixins.base_filtering import BaseFilteringInput

@strawberry.type
class PermissionObject:
    unique_id: str
    name: str
    code: str
    is_active: bool

@strawberry.type
class PermissionGroupObject:
    unique_id: str
    name: str
    description: Optional[str]
    is_active: bool
    permissions: List[PermissionObject]

@strawberry.type
class RoleObject:
    unique_id: str
    name: str
    is_super_admin: bool
    is_system_default: bool
    is_active: bool
    users_count: int
    permissions: List[PermissionObject]

@strawberry.input
class RoleInput:
    unique_id: Optional[str] = None
    name: str
    is_super_admin: bool = False
    permissions: List[str]

@strawberry.input
class AssignRoleInput:
    user_id: str
    role_id: str

@strawberry.input
class RoleFilteringInput(BaseFilteringInput):
    pass
