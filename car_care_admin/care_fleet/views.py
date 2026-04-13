import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.fleet_dto import DriverObject, DriverAssignmentObject, DriverInput, DriverAssignmentInput
from care_dto_builder.fleet_builder import FleetBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_driver(self, info: Info, input: DriverInput) -> SingleResponse[DriverObject]:
        from care_fleet.models import Driver
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        driver = Driver.objects.create(
            owner=user,
            name=input.name,
            phone=input.phone,
            license_number=input.license_number,
            license_expiry=input.license_expiry,
            avatar_url=input.avatar_url,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FleetBuilder.get_driver_data(str(driver.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_driver(self, info: Info, input: DriverInput) -> SingleResponse[DriverObject]:
        from care_fleet.models import Driver

        auth = info.context.auth
        driver = Driver.objects.filter(
            unique_id=input.unique_id, owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not driver:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            driver.name = input.name
        if input.phone:
            driver.phone = input.phone
        if input.license_number is not None:
            driver.license_number = input.license_number
        if input.license_expiry is not None:
            driver.license_expiry = input.license_expiry
        if input.avatar_url is not None:
            driver.avatar_url = input.avatar_url

        driver.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FleetBuilder.get_driver_data(str(driver.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_driver(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_fleet.models import Driver

        auth = info.context.auth
        driver = Driver.objects.filter(
            unique_id=unique_id, owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not driver:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        driver.is_deleted = True
        driver.is_active = False
        driver.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @authenticated_required()
    def assign_driver(self, info: Info, input: DriverAssignmentInput) -> SingleResponse[DriverAssignmentObject]:
        from care_fleet.models import Driver, DriverAssignment
        from care_vehicles.models import Vehicle
        from django.utils.dateparse import parse_datetime

        auth = info.context.auth
        driver = Driver.objects.filter(
            unique_id=input.driver_id, owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not driver:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        start_date = parse_datetime(input.start_date) if input.start_date else None

        assignment = DriverAssignment.objects.create(
            driver=driver,
            vehicle=vehicle,
            start_date=start_date,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FleetBuilder.get_assignment_data(str(assignment.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def end_assignment(self, info: Info, unique_id: str) -> SingleResponse[DriverAssignmentObject]:
        from care_fleet.models import DriverAssignment
        from django.utils import timezone

        auth = info.context.auth
        assignment = DriverAssignment.objects.filter(
            unique_id=unique_id, driver__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not assignment:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        assignment.end_date = timezone.now()
        assignment.is_active = False
        assignment.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FleetBuilder.get_assignment_data(str(assignment.unique_id)),
        )
