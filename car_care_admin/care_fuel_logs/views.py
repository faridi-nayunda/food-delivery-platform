import strawberry
from django.utils.dateparse import parse_datetime
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.fuel_log_dto import FuelLogObject, FuelLogInput
from care_dto_builder.fuel_log_builder import FuelLogBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_fuel_log(self, info: Info, input: FuelLogInput) -> SingleResponse[FuelLogObject]:
        from care_fuel_logs.models import FuelLog
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        date = parse_datetime(input.date) if input.date else None
        if not date:
            from django.utils import timezone
            date = timezone.now()

        log = FuelLog.objects.create(
            vehicle=vehicle,
            liters=input.liters,
            cost_per_liter=input.cost_per_liter,
            total_cost=input.total_cost,
            mileage=input.mileage,
            station=input.station,
            date=date,
            notes=input.notes,
        )

        # Update vehicle mileage if the fuel log has a higher reading
        if vehicle.mileage is None or input.mileage > vehicle.mileage:
            vehicle.mileage = input.mileage
            vehicle.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FuelLogBuilder.get_fuel_log_data(str(log.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_fuel_log(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_fuel_logs.models import FuelLog

        auth = info.context.auth
        log = FuelLog.objects.filter(
            unique_id=unique_id, vehicle__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not log:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        log.is_deleted = True
        log.is_active = False
        log.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
