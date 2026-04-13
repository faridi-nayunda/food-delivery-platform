import strawberry
from typing import List, Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.spare_part_dto import SparePartCategoryObject, SparePartObject, SparePartFilteringInput
from care_dto_builder.spare_part_builder import SparePartBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data


@strawberry.type
class Query:

    @strawberry.field
    def get_spare_part_categories(self, info: Info) -> ListResponse[SparePartCategoryObject]:
        from care_spare_parts.models import SparePartCategory

        categories = SparePartCategory.objects.filter(is_deleted=False).order_by('name')
        data = [SparePartBuilder.get_category_data(str(c.unique_id)) for c in categories]

        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    def get_spare_parts(self, info: Info, filtering: Optional[SparePartFilteringInput] = None) -> ListResponse[SparePartObject]:
        from care_spare_parts.models import SparePart

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.category_id:
                filters &= Q(category__unique_id=filtering.category_id)
            if filtering.brand:
                filters &= Q(brand__icontains=filtering.brand)
            if filtering.in_stock is not None:
                filters &= Q(in_stock=filtering.in_stock)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=SparePart,
            filters=filters,
            builder_function=SparePartBuilder.get_spare_part_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    def get_spare_part(self, info: Info, unique_id: str) -> SingleResponse[SparePartObject]:
        data = SparePartBuilder.get_spare_part_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
