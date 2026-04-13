import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.verification_dto import VerificationRequestObject, VerificationFilteringInput
from care_dto_builder.verification_builder import VerificationBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_verifications'])
    def get_verifications(self, info: Info, filtering: Optional[VerificationFilteringInput] = None) -> ListResponse[VerificationRequestObject]:
        from care_verification.models import VerificationRequest

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.requester_id:
                filters &= Q(requester__pk=filtering.requester_id)
            if filtering.entity_type:
                filters &= Q(entity_type=filtering.entity_type)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=VerificationRequest,
            filters=filters,
            builder_function=VerificationBuilder.get_verification_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_verifications'])
    def get_verification(self, info: Info, unique_id: str) -> SingleResponse[VerificationRequestObject]:
        data = VerificationBuilder.get_verification_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_verifications(self, info: Info, filtering: Optional[VerificationFilteringInput] = None) -> ListResponse[VerificationRequestObject]:
        from care_verification.models import VerificationRequest

        auth = info.context.auth
        filters = Q(is_deleted=False, requester__pk=auth.user_id)

        if filtering:
            if filtering.entity_type:
                filters &= Q(entity_type=filtering.entity_type)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=VerificationRequest,
            filters=filters,
            builder_function=VerificationBuilder.get_verification_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
