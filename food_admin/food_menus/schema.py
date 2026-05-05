import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.menu_dto import MenuCategoryObject, MenuItemObject, MenuFilteringInput
from food_dto_builder.menu_builder import MenuBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data


@strawberry.type
class Query:

    @strawberry.field
    def get_menu_categories(self, info: Info, filtering: Optional[MenuFilteringInput] = None) -> ListResponse[MenuCategoryObject]:
        from food_menus.models import MenuCategory

        filters = Q(is_deleted=False)
        
        if filtering:
            if filtering.restaurant_id:
                filters &= Q(restaurant__unique_id=filtering.restaurant_id)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=MenuCategory,
            filters=filters,
            builder_function=MenuBuilder.get_menu_category_data,
            filtering=filtering,
        )

    @strawberry.field
    def get_menu_items(self, info: Info, filtering: Optional[MenuFilteringInput] = None) -> ListResponse[MenuItemObject]:
        from food_menus.models import MenuItem

        filters = Q(is_deleted=False)
        
        if filtering:
            if filtering.restaurant_id:
                filters &= Q(restaurant__unique_id=filtering.restaurant_id)
            if filtering.category_id:
                filters &= Q(category__unique_id=filtering.category_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.is_popular is not None:
                filters &= Q(is_popular=filtering.is_popular)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=MenuItem,
            filters=filters,
            builder_function=MenuBuilder.get_menu_item_data,
            filtering=filtering,
        )
