import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.review_dto import ReviewObject, ReviewFilteringInput
from care_dto_builder.review_builder import ReviewBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_services'])
    def get_reviews(self, info: Info, filtering: Optional[ReviewFilteringInput] = None) -> ListResponse[ReviewObject]:
        from care_reviews.models import Review

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.garage_id:
                filters &= Q(garage__unique_id=filtering.garage_id)
            if filtering.mechanic_id:
                filters &= Q(mechanic__unique_id=filtering.mechanic_id)
            if filtering.yard_id:
                filters &= Q(yard__unique_id=filtering.yard_id)
            if filtering.rating is not None:
                filters &= Q(rating=filtering.rating)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Review,
            filters=filters,
            builder_function=ReviewBuilder.get_review_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    def get_review(self, info: Info, unique_id: str) -> SingleResponse[ReviewObject]:
        data = ReviewBuilder.get_review_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
