import strawberry
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.maintenance_dto import MaintenanceScheduleObject, MaintenanceScheduleInput
from care_dto_builder.maintenance_builder import MaintenanceBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_maintenance_schedule(self, info: Info, input: MaintenanceScheduleInput) -> SingleResponse[MaintenanceScheduleObject]:
        from care_maintenance.models import MaintenanceSchedule
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        last_service_date = parse_datetime(input.last_service_date) if input.last_service_date else None
        next_due_date = parse_datetime(input.next_due_date) if input.next_due_date else None

        schedule = MaintenanceSchedule.objects.create(
            vehicle=vehicle,
            service_name=input.service_name,
            service_name_en=input.service_name_en,
            km_interval=input.km_interval,
            month_interval=input.month_interval,
            last_service_date=last_service_date,
            last_service_mileage=input.last_service_mileage,
            next_due_date=next_due_date,
            next_due_mileage=input.next_due_mileage,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MaintenanceBuilder.get_maintenance_schedule_data(str(schedule.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_maintenance_schedule(self, info: Info, input: MaintenanceScheduleInput) -> SingleResponse[MaintenanceScheduleObject]:
        from care_maintenance.models import MaintenanceSchedule

        auth = info.context.auth
        schedule = MaintenanceSchedule.objects.filter(
            unique_id=input.unique_id, vehicle__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not schedule:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.service_name:
            schedule.service_name = input.service_name
        if input.service_name_en is not None:
            schedule.service_name_en = input.service_name_en
        if input.km_interval is not None:
            schedule.km_interval = input.km_interval
        if input.month_interval is not None:
            schedule.month_interval = input.month_interval
        if input.last_service_date is not None:
            schedule.last_service_date = parse_datetime(input.last_service_date) or schedule.last_service_date
        if input.last_service_mileage is not None:
            schedule.last_service_mileage = input.last_service_mileage
        if input.next_due_date is not None:
            schedule.next_due_date = parse_datetime(input.next_due_date) or schedule.next_due_date
        if input.next_due_mileage is not None:
            schedule.next_due_mileage = input.next_due_mileage

        schedule.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MaintenanceBuilder.get_maintenance_schedule_data(str(schedule.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def complete_maintenance(self, info: Info, unique_id: str) -> SingleResponse[MaintenanceScheduleObject]:
        from care_maintenance.models import MaintenanceSchedule
        from care_vehicles.models import Vehicle
        from dateutil.relativedelta import relativedelta

        auth = info.context.auth
        schedule = MaintenanceSchedule.objects.filter(
            unique_id=unique_id, vehicle__owner__pk=auth.user_id, is_deleted=False,
        ).select_related('vehicle').first()
        if not schedule:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        now = timezone.now()
        schedule.last_service_date = now
        schedule.last_service_mileage = schedule.vehicle.mileage

        # Calculate next due date based on month interval
        if schedule.month_interval and schedule.month_interval > 0:
            schedule.next_due_date = now + relativedelta(months=schedule.month_interval)

        # Calculate next due mileage based on km interval
        if schedule.km_interval and schedule.km_interval > 0 and schedule.vehicle.mileage:
            schedule.next_due_mileage = schedule.vehicle.mileage + schedule.km_interval

        schedule.is_overdue = False
        schedule.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MaintenanceBuilder.get_maintenance_schedule_data(str(schedule.unique_id)),
        )
