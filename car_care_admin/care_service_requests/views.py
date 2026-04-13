import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.service_request_dto import ServiceRequestObject, ServiceRequestInput
from care_dto_builder.service_request_builder import ServiceRequestBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_service_request(self, info: Info, input: ServiceRequestInput) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        mechanic = None
        if input.mechanic_id:
            from care_mechanics.models import MechanicProfile
            mechanic = MechanicProfile.objects.filter(unique_id=input.mechanic_id).first()

        vehicle = None
        if input.vehicle_id:
            from care_vehicles.models import Vehicle
            vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id).first()

        scheduled_date = None
        if input.scheduled_date:
            from django.utils.dateparse import parse_datetime
            scheduled_date = parse_datetime(input.scheduled_date)

        request = ServiceRequest.objects.create(
            requester=user,
            mechanic=mechanic,
            vehicle=vehicle,
            description=input.description,
            location=input.location,
            latitude=input.latitude,
            longitude=input.longitude,
            urgency=input.urgency if input.urgency else 'MEDIUM',
            scheduled_date=scheduled_date,
            estimated_cost=input.estimated_cost,
            notes=input.notes,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_service_request(self, info: Info, input: ServiceRequestInput) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest

        auth = info.context.auth
        request = ServiceRequest.objects.filter(unique_id=input.unique_id, requester__pk=auth.user_id).first()
        if not request:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.description:
            request.description = input.description
        if input.location is not None:
            request.location = input.location
        if input.latitude is not None:
            request.latitude = input.latitude
        if input.longitude is not None:
            request.longitude = input.longitude
        if input.urgency is not None:
            request.urgency = input.urgency
        if input.scheduled_date is not None:
            from django.utils.dateparse import parse_datetime
            parsed = parse_datetime(input.scheduled_date)
            if parsed:
                request.scheduled_date = parsed
        if input.estimated_cost is not None:
            request.estimated_cost = input.estimated_cost
        if input.notes is not None:
            request.notes = input.notes

        if input.mechanic_id:
            from care_mechanics.models import MechanicProfile
            mechanic = MechanicProfile.objects.filter(unique_id=input.mechanic_id).first()
            if mechanic:
                request.mechanic = mechanic

        if input.vehicle_id:
            from care_vehicles.models import Vehicle
            vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id).first()
            if vehicle:
                request.vehicle = vehicle

        request.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def accept_service_request(self, info: Info, unique_id: str) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        mechanic = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not mechanic:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        request = ServiceRequest.objects.filter(unique_id=unique_id).first()
        if not request:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if request.status != 'PENDING':
            return SingleResponse(response=ResponseObjects.get_response(2, 'Only pending requests can be accepted.'), data=None)

        request.mechanic = mechanic
        request.status = 'ACCEPTED'
        request.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def decline_service_request(self, info: Info, unique_id: str) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        mechanic = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not mechanic:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        request = ServiceRequest.objects.filter(unique_id=unique_id, mechanic=mechanic).first()
        if not request:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        request.status = 'DECLINED'
        request.mechanic = None
        request.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def complete_service_request(self, info: Info, unique_id: str) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        mechanic = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not mechanic:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        request = ServiceRequest.objects.filter(unique_id=unique_id, mechanic=mechanic).first()
        if not request:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if request.status != 'ACCEPTED':
            return SingleResponse(response=ResponseObjects.get_response(2, 'Only accepted requests can be completed.'), data=None)

        request.status = 'COMPLETED'
        request.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def cancel_service_request(self, info: Info, unique_id: str) -> SingleResponse[ServiceRequestObject]:
        from care_service_requests.models import ServiceRequest

        auth = info.context.auth
        request = ServiceRequest.objects.filter(unique_id=unique_id, requester__pk=auth.user_id).first()
        if not request:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        request.status = 'CANCELLED'
        request.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceRequestBuilder.get_service_request_data(str(request.unique_id)),
        )
