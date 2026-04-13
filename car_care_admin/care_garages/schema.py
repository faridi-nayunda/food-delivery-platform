import strawberry
from typing import List, Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.garage_dto import (
    GarageObject,
    GarageServiceObject,
    GarageHoursObject,
    GarageBranchObject,
    StaffObject,
    GarageCustomerObject,
    GarageFilteringInput,
)
from care_dto_builder.garage_builder import GarageBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garages(self, info: Info, filtering: Optional[GarageFilteringInput] = None) -> ListResponse[GarageObject]:
        from care_garages.models import Garage

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.owner_id:
                filters &= Q(owner__user_profile__unique_id=filtering.owner_id)
            if filtering.garage_type:
                filters &= Q(garage_type=filtering.garage_type.value)
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.city:
                filters &= Q(city__icontains=filtering.city)
            if filtering.region:
                filters &= Q(region__icontains=filtering.region)
            if filtering.is_verified is not None:
                filters &= Q(is_verified=filtering.is_verified)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Garage,
            filters=filters,
            builder_function=GarageBuilder.get_garage_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage(self, info: Info, unique_id: str) -> SingleResponse[GarageObject]:
        data = GarageBuilder.get_garage_data(unique_id, include_details=True)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_garages(self, info: Info) -> ListResponse[GarageObject]:
        from care_garages.models import Garage

        auth = info.context.auth
        garages = Garage.objects.filter(owner__pk=auth.user_id, is_deleted=False)
        data = [
            GarageBuilder.get_garage_data(str(g.unique_id), include_details=True)
            for g in garages
        ]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage_services(self, info: Info, garage_id: str) -> ListResponse[GarageServiceObject]:
        from care_garages.models import Garage, GarageService

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        services = GarageService.objects.filter(garage=garage, is_deleted=False)
        data = [GarageBuilder.get_garage_service_data(str(s.unique_id)) for s in services]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage_hours(self, info: Info, garage_id: str) -> ListResponse[GarageHoursObject]:
        from care_garages.models import Garage, GarageHours

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        hours = GarageHours.objects.filter(garage=garage, is_deleted=False)
        data = [GarageBuilder.get_garage_hours_data(str(h.unique_id)) for h in hours]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage_branches(self, info: Info, garage_id: str) -> ListResponse[GarageBranchObject]:
        from care_garages.models import Garage, GarageBranch

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        branches = GarageBranch.objects.filter(garage=garage, is_deleted=False)
        data = [GarageBuilder.get_garage_branch_data(str(b.unique_id)) for b in branches]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage_staff(self, info: Info, garage_id: str) -> ListResponse[StaffObject]:
        from care_garages.models import Garage, Staff

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        staff = Staff.objects.filter(garage=garage, is_deleted=False)
        data = [GarageBuilder.get_staff_data(str(s.unique_id)) for s in staff]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_garages'])
    def get_garage_customers(
        self, info: Info, garage_id: str, filtering: Optional[GarageFilteringInput] = None
    ) -> ListResponse[GarageCustomerObject]:
        from care_garages.models import Garage, GarageCustomer

        garage = Garage.objects.filter(unique_id=garage_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(garage=garage, is_deleted=False)

        if filtering:
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=GarageCustomer,
            filters=filters,
            builder_function=GarageBuilder.get_garage_customer_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
