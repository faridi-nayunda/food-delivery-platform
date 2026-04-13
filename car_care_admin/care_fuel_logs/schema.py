import strawberry
from typing import Optional
from django.db.models import Q, Sum, Avg, Count
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.fuel_log_dto import FuelLogObject, FuelLogFilteringInput, FuelStatsObject
from care_dto_builder.fuel_log_builder import FuelLogBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def get_vehicle_fuel_logs(self, info: Info, vehicle_id: str, filtering: Optional[FuelLogFilteringInput] = None) -> ListResponse[FuelLogObject]:
        from care_fuel_logs.models import FuelLog
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        filters = Q(is_deleted=False, vehicle=vehicle)

        if filtering:
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=FuelLog,
            filters=filters,
            builder_function=FuelLogBuilder.get_fuel_log_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def get_fuel_stats(self, info: Info, vehicle_id: str) -> SingleResponse[FuelStatsObject]:
        from care_fuel_logs.models import FuelLog
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        logs = FuelLog.objects.filter(is_deleted=False, vehicle=vehicle)
        stats = logs.aggregate(
            total_liters=Sum('liters'),
            total_cost=Sum('total_cost'),
            avg_cost_per_liter=Avg('cost_per_liter'),
            log_count=Count('primary_key'),
        )

        # Compute average km per liter from mileage differences
        avg_km_per_liter = 0.0
        ordered_logs = logs.order_by('mileage').values_list('mileage', 'liters')
        log_list = list(ordered_logs)
        if len(log_list) > 1:
            total_km = log_list[-1][0] - log_list[0][0]
            total_liters_consumed = sum(l[1] for l in log_list[1:])  # exclude first fill-up
            if total_liters_consumed > 0:
                avg_km_per_liter = round(total_km / total_liters_consumed, 2)

        data = FuelStatsObject(
            total_liters=float(stats['total_liters'] or 0),
            total_cost=float(stats['total_cost'] or 0),
            avg_cost_per_liter=round(float(stats['avg_cost_per_liter'] or 0), 2),
            avg_km_per_liter=avg_km_per_liter,
            log_count=stats['log_count'] or 0,
        )

        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
