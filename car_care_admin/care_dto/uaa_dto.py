import strawberry
from typing import List, Optional


# -- Permission Group ---------------------------------------------------------

@strawberry.type
class PermissionInGroupObject:
    """Flat permission type used inside PermissionGroupObject (avoids circular ref)."""
    unique_id: str
    name: str
    code: str
    is_active: bool = True


@strawberry.type
class PermissionGroupObject:
    unique_id: str
    name: str
    description: Optional[str] = None
    is_default: bool = False
    is_active: bool = True
    permissions: Optional[List[PermissionInGroupObject]] = None


@strawberry.input
class PermissionGroupInput:
    unique_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    is_default: Optional[bool] = False


# -- Permission ---------------------------------------------------------------

@strawberry.type
class PermissionObject:
    unique_id: str
    name: str
    code: str
    is_global: bool = False
    is_active: bool = True
    group: Optional[PermissionGroupObject] = None


@strawberry.input
class PermissionInput:
    unique_id: Optional[str] = None
    name: str
    code: str
    group_id: Optional[str] = None
    is_global: Optional[bool] = False


# -- Role ---------------------------------------------------------------------

@strawberry.type
class RoleObject:
    unique_id: str
    name: str
    is_super_admin: bool = False
    is_system_default: bool = False
    is_active: bool = True
    permissions: Optional[List[PermissionObject]] = None


@strawberry.input
class RoleInput:
    unique_id: Optional[str] = None
    name: str
    is_super_admin: Optional[bool] = False
    is_system_default: Optional[bool] = False
    permissions: Optional[List[str]] = None  # list of permission unique_ids


@strawberry.input
class AssignRemoveRolePermissionsInput:
    role_id: str
    assigned_permissions: Optional[List[str]] = None
    removed_permissions: Optional[List[str]] = None


# -- Assigned Role ------------------------------------------------------------

@strawberry.type
class AssignedRoleObject:
    unique_id: str
    role: RoleObject


@strawberry.input
class AssignRoleInput:
    user_id: str      # unique_id of user profile
    role_id: str      # unique_id of role
