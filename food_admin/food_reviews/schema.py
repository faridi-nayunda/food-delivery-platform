import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.review_dto import ReviewObject, ReviewFilteringInput
from food_dto_builder.review_builder import ReviewBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data


@strawberry.type
class Query:

    @strawberry.field
    def get_reviews(self, info: Info, filtering: Optional[ReviewFilteringInput] = None) -> ListResponse[ReviewObject]:
        from food_reviews.models import Review

        filters = Q(is_deleted=False)
        
        if filtering:
            if filtering.restaurant_id:
                filters &= Q(restaurant__unique_id=filtering.restaurant_id)
            if filtering.customer_id:
                filters &= Q(customer__user_profile__unique_id=filtering.customer_id)
            if filtering.min_rating:
                filters &= Q(rating__gte=filtering.min_rating)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Review,
            filters=filters,
            builder_function=ReviewBuilder.get_review_data,
            filtering=filtering,
        )

    @strawberry.field
    def get_review(self, info: Info, unique_id: str) -> SingleResponse[ReviewObject]:
        from food_reviews.models import Review
        
        review = Review.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not review:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ReviewBuilder.get_review_data(str(review.unique_id)),
        )
