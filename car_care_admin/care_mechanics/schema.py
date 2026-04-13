import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.mechanic_dto import MechanicProfileObject, MechanicFilteringInput
from care_dto_builder.mechanic_builder import MechanicBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_mechanics'])
    def get_mechanics(self, info: Info, filtering: Optional[MechanicFilteringInput] = None) -> ListResponse[MechanicProfileObject]:
        from care_mechanics.models import MechanicProfile

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.is_available is not None:
                filters &= Q(is_available=filtering.is_available)
            if filtering.is_verified is not None:
                filters &= Q(is_verified=filtering.is_verified)
            if filtering.has_workshop is not None:
                filters &= Q(has_workshop=filtering.has_workshop)
            if filtering.city:
                filters &= Q(service_regions__icontains=filtering.city)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=MechanicProfile,
            filters=filters,
            builder_function=MechanicBuilder.get_mechanic_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_mechanics'])
    def get_mechanic(self, info: Info, unique_id: str) -> SingleResponse[MechanicProfileObject]:
        data = MechanicBuilder.get_mechanic_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_mechanic_profile(self, info: Info) -> SingleResponse[MechanicProfileObject]:
        from care_mechanics.models import MechanicProfile
        auth = info.context.auth
        profile = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MechanicBuilder.get_mechanic_data(str(profile.unique_id)),
        )
