import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.vehicle_dto import VehicleObject, VehicleInput
from care_dto_builder.vehicle_builder import VehicleBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_vehicle(self, info: Info, input: VehicleInput) -> SingleResponse[VehicleObject]:
        from care_vehicles.models import Vehicle
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if Vehicle.objects.filter(plate_number=input.plate_number, is_deleted=False).exists():
            return SingleResponse(
                response=ResponseObjects.get_response(10, 'A vehicle with this plate number already exists.'),
                data=None,
            )

        vehicle = Vehicle.objects.create(
            owner=user,
            make=input.make,
            model=input.model,
            year=input.year,
            plate_number=input.plate_number,
            mileage=input.mileage,
            fuel_type=input.fuel_type,
            color=input.color,
            engine_size=input.engine_size,
            transmission=input.transmission,
            image_url=input.image_url,
            status=input.status or 'ACTIVE',
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=VehicleBuilder.get_vehicle_data(str(vehicle.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_vehicle(self, info: Info, input: VehicleInput) -> SingleResponse[VehicleObject]:
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=input.unique_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        # Check plate uniqueness if changed
        if input.plate_number and input.plate_number != vehicle.plate_number:
            if Vehicle.objects.filter(plate_number=input.plate_number, is_deleted=False).exclude(pk=vehicle.pk).exists():
                return SingleResponse(
                    response=ResponseObjects.get_response(10, 'A vehicle with this plate number already exists.'),
                    data=None,
                )

        if input.make:
            vehicle.make = input.make
        if input.model:
            vehicle.model = input.model
        if input.year:
            vehicle.year = input.year
        if input.plate_number:
            vehicle.plate_number = input.plate_number
        if input.mileage is not None:
            vehicle.mileage = input.mileage
        if input.fuel_type is not None:
            vehicle.fuel_type = input.fuel_type
        if input.color is not None:
            vehicle.color = input.color
        if input.engine_size is not None:
            vehicle.engine_size = input.engine_size
        if input.transmission is not None:
            vehicle.transmission = input.transmission
        if input.image_url is not None:
            vehicle.image_url = input.image_url
        if input.status is not None:
            vehicle.status = input.status

        vehicle.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=VehicleBuilder.get_vehicle_data(str(vehicle.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_vehicle(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=unique_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle.is_deleted = True
        vehicle.is_active = False
        vehicle.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
