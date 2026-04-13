import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.parking_dto import ParkingSpotObject, ParkingReservationObject, ParkingSpotInput, ParkingReservationInput
from care_dto_builder.parking_builder import ParkingBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def create_parking_spot(self, info: Info, input: ParkingSpotInput) -> SingleResponse[ParkingSpotObject]:
        from care_parking.models import ParkingSpot

        spot = ParkingSpot.objects.create(
            name=input.name,
            address=input.address,
            city=input.city,
            latitude=input.latitude,
            longitude=input.longitude,
            capacity=input.capacity,
            available_spots=input.available_spots,
            price_per_hour=input.price_per_hour,
            parking_type=input.parking_type or 'LOT',
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ParkingBuilder.get_parking_spot_data(str(spot.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def update_parking_spot(self, info: Info, input: ParkingSpotInput) -> SingleResponse[ParkingSpotObject]:
        from care_parking.models import ParkingSpot

        spot = ParkingSpot.objects.filter(unique_id=input.unique_id, is_deleted=False).first()
        if not spot:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            spot.name = input.name
        if input.address:
            spot.address = input.address
        if input.city:
            spot.city = input.city
        if input.latitude:
            spot.latitude = input.latitude
        if input.longitude:
            spot.longitude = input.longitude
        if input.capacity is not None:
            spot.capacity = input.capacity
        if input.available_spots is not None:
            spot.available_spots = input.available_spots
        if input.price_per_hour is not None:
            spot.price_per_hour = input.price_per_hour
        if input.parking_type is not None:
            spot.parking_type = input.parking_type

        spot.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ParkingBuilder.get_parking_spot_data(str(spot.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def reserve_parking(self, info: Info, input: ParkingReservationInput) -> SingleResponse[ParkingReservationObject]:
        from care_parking.models import ParkingSpot, ParkingReservation
        from care_vehicles.models import Vehicle
        from django.contrib.auth.models import User
        from django.utils.dateparse import parse_datetime

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        parking = ParkingSpot.objects.filter(unique_id=input.parking_id, is_deleted=False).first()
        if not parking:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = None
        if input.vehicle_id:
            vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, is_deleted=False).first()

        start_time = parse_datetime(input.start_time) if input.start_time else None
        end_time = parse_datetime(input.end_time) if input.end_time else None

        reservation = ParkingReservation.objects.create(
            user=user,
            parking=parking,
            vehicle=vehicle,
            start_time=start_time,
            end_time=end_time,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ParkingBuilder.get_parking_reservation_data(str(reservation.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def complete_reservation(self, info: Info, unique_id: str) -> SingleResponse[ParkingReservationObject]:
        from care_parking.models import ParkingReservation
        from django.utils import timezone

        auth = info.context.auth
        reservation = ParkingReservation.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not reservation:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        reservation.status = 'COMPLETED'
        reservation.end_time = timezone.now()
        reservation.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ParkingBuilder.get_parking_reservation_data(str(reservation.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def cancel_reservation(self, info: Info, unique_id: str) -> SingleResponse[ParkingReservationObject]:
        from care_parking.models import ParkingReservation

        auth = info.context.auth
        reservation = ParkingReservation.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not reservation:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        reservation.status = 'CANCELLED'
        reservation.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ParkingBuilder.get_parking_reservation_data(str(reservation.unique_id)),
        )
