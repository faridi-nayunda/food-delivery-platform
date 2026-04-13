import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.booking_dto import BookingObject, BookingInput
from care_dto_builder.booking_builder import BookingBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_booking(self, info: Info, input: BookingInput) -> SingleResponse[BookingObject]:
        from care_bookings.models import Booking
        from django.contrib.auth.models import User
        from care_garages.models import Garage, GarageService
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        garage = Garage.objects.filter(unique_id=input.garage_id).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        service = None
        if input.service_id:
            service = GarageService.objects.filter(unique_id=input.service_id).first()

        from django.utils.dateparse import parse_datetime
        date = parse_datetime(input.date) if input.date else None
        if not date:
            return SingleResponse(response=ResponseObjects.get_response(2, 'Invalid date provided.'), data=None)

        booking = Booking.objects.create(
            user=user,
            garage=garage,
            vehicle=vehicle,
            service=service,
            date=date,
            time_slot=input.time_slot,
            notes=input.notes,
            total_amount=input.total_amount,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=BookingBuilder.get_booking_data(str(booking.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_booking(self, info: Info, input: BookingInput) -> SingleResponse[BookingObject]:
        from care_bookings.models import Booking

        auth = info.context.auth
        booking = Booking.objects.filter(unique_id=input.unique_id, user__pk=auth.user_id).first()
        if not booking:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if booking.status != 'PENDING':
            return SingleResponse(response=ResponseObjects.get_response(2, 'Only pending bookings can be updated.'), data=None)

        if input.date:
            from django.utils.dateparse import parse_datetime
            parsed_date = parse_datetime(input.date)
            if parsed_date:
                booking.date = parsed_date

        if input.time_slot is not None:
            booking.time_slot = input.time_slot
        if input.notes is not None:
            booking.notes = input.notes
        if input.total_amount is not None:
            booking.total_amount = input.total_amount

        if input.service_id:
            from care_garages.models import GarageService
            service = GarageService.objects.filter(unique_id=input.service_id).first()
            if service:
                booking.service = service

        booking.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=BookingBuilder.get_booking_data(str(booking.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_bookings'])
    def update_booking_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[BookingObject]:
        from care_bookings.models import Booking

        booking = Booking.objects.filter(unique_id=unique_id).first()
        if not booking:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        booking.status = status
        booking.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=BookingBuilder.get_booking_data(str(booking.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def cancel_booking(self, info: Info, unique_id: str) -> SingleResponse[BookingObject]:
        from care_bookings.models import Booking

        auth = info.context.auth
        booking = Booking.objects.filter(unique_id=unique_id, user__pk=auth.user_id).first()
        if not booking:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        booking.status = 'CANCELLED'
        booking.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=BookingBuilder.get_booking_data(str(booking.unique_id)),
        )
