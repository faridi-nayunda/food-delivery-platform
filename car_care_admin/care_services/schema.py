import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.service_dto import ServiceRecordObject, ServiceRecordFilteringInput
from care_dto_builder.service_builder import ServiceBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_services'])
    def get_service_records(self, info: Info, filtering: Optional[ServiceRecordFilteringInput] = None) -> ListResponse[ServiceRecordObject]:
        from care_services.models import ServiceRecord

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.vehicle_id:
                filters &= Q(vehicle__unique_id=filtering.vehicle_id)
            if filtering.garage_id:
                filters &= Q(garage__unique_id=filtering.garage_id)
            if filtering.category:
                filters &= Q(category=filtering.category.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRecord,
            filters=filters,
            builder_function=ServiceBuilder.get_service_record_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def get_vehicle_service_history(self, info: Info, vehicle_id: str, filtering: Optional[ServiceRecordFilteringInput] = None) -> ListResponse[ServiceRecordObject]:
        from care_services.models import ServiceRecord
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, vehicle=vehicle)

        if filtering:
            if filtering.category:
                filters &= Q(category=filtering.category.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRecord,
            filters=filters,
            builder_function=ServiceBuilder.get_service_record_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_services'])
    def get_garage_service_records(self, info: Info, garage_id: str, filtering: Optional[ServiceRecordFilteringInput] = None) -> ListResponse[ServiceRecordObject]:
        from care_services.models import ServiceRecord
        from care_garages.models import Garage

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, garage=garage)

        if filtering:
            if filtering.category:
                filters &= Q(category=filtering.category.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=ServiceRecord,
            filters=filters,
            builder_function=ServiceBuilder.get_service_record_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
