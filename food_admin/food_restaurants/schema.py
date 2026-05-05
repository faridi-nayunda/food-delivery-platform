import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.restaurant_dto import RestaurantObject, RestaurantFilteringInput
from food_dto_builder.restaurant_builder import RestaurantBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data


@strawberry.type
class Query:

    @strawberry.field
    def get_restaurants(self, info: Info, filtering: Optional[RestaurantFilteringInput] = None) -> ListResponse[RestaurantObject]:
        from food_restaurants.models import Restaurant

        filters = Q(is_deleted=False)
        
        if filtering:
            if filtering.owner_id:
                filters &= Q(owner__user_profile__unique_id=filtering.owner_id)
            if filtering.category:
                filters &= Q(category=filtering.category.value)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.is_featured is not None:
                filters &= Q(is_featured=filtering.is_featured)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Restaurant,
            filters=filters,
            builder_function=RestaurantBuilder.get_restaurant_data,
            filtering=filtering,
        )

    @strawberry.field
    def get_restaurant(self, info: Info, unique_id: Optional[str] = None, slug: Optional[str] = None) -> SingleResponse[RestaurantObject]:
        from food_restaurants.models import Restaurant
        
        if unique_id:
            restaurant = Restaurant.objects.filter(unique_id=unique_id, is_deleted=False).first()
        elif slug:
            restaurant = Restaurant.objects.filter(slug=slug, is_deleted=False).first()
        else:
            return SingleResponse(response=ResponseObjects.get_response(2, "Must provide unique_id or slug"), data=None)
            
        if not restaurant:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=RestaurantBuilder.get_restaurant_data(str(restaurant.unique_id)),
        )
