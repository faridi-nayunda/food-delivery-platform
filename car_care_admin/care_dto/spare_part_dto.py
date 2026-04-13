import strawberry
from typing import Optional
from care_mixins.base_filtering import BaseFilteringInput


# -- Spare Part Category ------------------------------------------------------

@strawberry.type
class SparePartCategoryObject:
    unique_id: str
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    icon_url: Optional[str] = None
    created_at: Optional[str] = None


@strawberry.input
class SparePartCategoryInput:
    unique_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    icon_url: Optional[str] = None


# -- Spare Part ---------------------------------------------------------------

@strawberry.type
class SparePartObject:
    unique_id: str
    category_id: Optional[str] = None
    seller_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    price: float = 0
    brand: Optional[str] = None
    compatibility: Optional[str] = None
    image_url: Optional[str] = None
    in_stock: bool = True
    is_active: bool = True
    created_at: Optional[str] = None


@strawberry.input
class SparePartInput:
    unique_id: Optional[str] = None
    category_id: Optional[str] = None
    name: str = ''
    name_en: Optional[str] = None
    description: Optional[str] = None
    price: float = 0
    brand: Optional[str] = None
    compatibility: Optional[str] = None
    image_url: Optional[str] = None
    in_stock: Optional[bool] = None


@strawberry.input
class SparePartFilteringInput(BaseFilteringInput):
    category_id: Optional[str] = None
    brand: Optional[str] = None
    in_stock: Optional[bool] = None
