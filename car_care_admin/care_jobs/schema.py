import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.job_dto import JobObject, JobFilteringInput
from care_dto_builder.job_builder import JobBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_jobs'])
    def get_jobs(self, info: Info, filtering: Optional[JobFilteringInput] = None) -> ListResponse[JobObject]:
        from care_jobs.models import Job

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.garage_id:
                filters &= Q(garage__unique_id=filtering.garage_id)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.vehicle_id:
                filters &= Q(vehicle__unique_id=filtering.vehicle_id)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Job,
            filters=filters,
            builder_function=JobBuilder.get_job_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_jobs'])
    def get_job(self, info: Info, unique_id: str) -> SingleResponse[JobObject]:
        data = JobBuilder.get_job_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_jobs'])
    def get_garage_jobs(self, info: Info, garage_id: str, filtering: Optional[JobFilteringInput] = None) -> ListResponse[JobObject]:
        from care_jobs.models import Job

        filters = Q(is_deleted=False, garage__unique_id=garage_id)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.vehicle_id:
                filters &= Q(vehicle__unique_id=filtering.vehicle_id)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Job,
            filters=filters,
            builder_function=JobBuilder.get_job_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
