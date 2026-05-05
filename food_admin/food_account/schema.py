import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.account_dto import UserObject, UserFilteringInput
from food_dto_builder.account_builder import AccountBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def my_profile(self, info: Info) -> SingleResponse[UserObject]:
        from food_account.models import UsersProfiles
        auth = info.context.auth
        profile = UsersProfiles.objects.filter(user__pk=auth.user_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=AccountBuilder.get_user_data(str(profile.unique_id)),
        )

    @strawberry.field
    @login_required(['can_view_users'])
    def get_users(self, info: Info, filtering: Optional[UserFilteringInput] = None) -> ListResponse[UserObject]:
        from food_account.models import UsersProfiles

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.unique_id:
                filters &= Q(unique_id=filtering.unique_id)
            if filtering.role_name:
                filters &= Q(user__assigned_role__role__name=filtering.role_name)
            if filtering.profile_type:
                filters &= Q(profile_type=filtering.profile_type.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=UsersProfiles,
            filters=filters,
            builder_function=AccountBuilder.get_user_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
