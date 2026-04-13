import strawberry
from typing import Optional, List
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.yard_dto import (
    YardObject, YardFilteringInput,
    YardVehicleObject, YardVehicleFilteringInput,
    BuyerInquiryObject, BuyerInquiryFilteringInput,
    SaleObject,
)
from care_dto_builder.yard_builder import YardBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_yards(self, info: Info, filtering: Optional[YardFilteringInput] = None) -> ListResponse[YardObject]:
        from care_yards.models import Yard

        filters = Q(is_deleted=False)

        if filtering:
            if filtering.owner_id:
                filters &= Q(owner__user_profile__unique_id=filtering.owner_id)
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
            model=Yard,
            filters=filters,
            builder_function=YardBuilder.get_yard_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_yard(self, info: Info, unique_id: str) -> SingleResponse[YardObject]:
        data = YardBuilder.get_yard_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def my_yards(self, info: Info) -> ListResponse[YardObject]:
        from care_yards.models import Yard

        auth = info.context.auth
        yards = Yard.objects.filter(is_deleted=False, owner__pk=auth.user_id)
        data = [YardBuilder.get_yard_data(str(y.unique_id)) for y in yards]

        return ListResponse(
            response=ResponseObjects.get_response(1),
            data=data,
        )

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_yard_vehicles(self, info: Info, yard_id: str, filtering: Optional[YardVehicleFilteringInput] = None) -> ListResponse[YardVehicleObject]:
        from care_yards.models import YardVehicle, Yard

        yard = Yard.objects.filter(unique_id=yard_id, is_deleted=False).first()
        if not yard:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, yard=yard)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            if filtering.make:
                filters &= Q(make__icontains=filtering.make)
            if filtering.fuel_type:
                filters &= Q(fuel_type=filtering.fuel_type.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=YardVehicle,
            filters=filters,
            builder_function=YardBuilder.get_yard_vehicle_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_yard_vehicle(self, info: Info, unique_id: str) -> SingleResponse[YardVehicleObject]:
        data = YardBuilder.get_yard_vehicle_data(unique_id)
        if not data:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_buyer_inquiries(self, info: Info, yard_id: str, filtering: Optional[BuyerInquiryFilteringInput] = None) -> ListResponse[BuyerInquiryObject]:
        from care_yards.models import BuyerInquiry, Yard

        yard = Yard.objects.filter(unique_id=yard_id, is_deleted=False).first()
        if not yard:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, yard=yard)

        if filtering:
            if filtering.status:
                filters &= Q(status=filtering.status.value)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=BuyerInquiry,
            filters=filters,
            builder_function=YardBuilder.get_buyer_inquiry_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @login_required(['can_view_yards'])
    def get_yard_sales(self, info: Info, yard_id: str, filtering: Optional[YardFilteringInput] = None) -> ListResponse[SaleObject]:
        from care_yards.models import Sale, Yard

        yard = Yard.objects.filter(unique_id=yard_id, is_deleted=False).first()
        if not yard:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, yard=yard)

        if filtering:
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Sale,
            filters=filters,
            builder_function=YardBuilder.get_sale_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )
