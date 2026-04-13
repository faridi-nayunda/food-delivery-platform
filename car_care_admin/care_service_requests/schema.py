import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.service_request_dto import ServiceRequestObject, ServiceRequestFilteringInput
from care_dto_builder.service_request_builder import ServiceRequestBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_services'])
    def get_service_requests(self, info: Info, filtering: Optional[ServiceRequestFilteringInput] = None) -> ListResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.requester_id:
                filters &= Q(requester__pk=filtering.requester_id)
            if filtering.mechanic_id:
                filters &= Q(mechanic__unique_id=filtering.mechanic_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.urgency:
                filters &= Q(urgency=filtering.urgency.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRequest,
            filters=filters,
            builder_function=ServiceRequestBuilder.get_service_request_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_services'])
    def get_service_request(self, info: Info, unique_id: str) -> SingleResponse[ServiceRequestObject]:
        data = ServiceRequestBuilder.get_service_request_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_service_requests(self, info: Info, filtering: Optional[ServiceRequestFilteringInput] = None) -> ListResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest

        auth = info.context.auth
        filters = Q(is_deleted=False, requester__pk=auth.user_id)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.urgency:
                filters &= Q(urgency=filtering.urgency.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRequest,
            filters=filters,
            builder_function=ServiceRequestBuilder.get_service_request_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def pending_mechanic_requests(self, info: Info, filtering: Optional[ServiceRequestFilteringInput] = None) -> ListResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        mechanic = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not mechanic:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, mechanic=mechanic, status='PENDING')

        if filtering:
            if filtering.urgency:
                filters &= Q(urgency=filtering.urgency.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRequest,
            filters=filters,
            builder_function=ServiceRequestBuilder.get_service_request_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
