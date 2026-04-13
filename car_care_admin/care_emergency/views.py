import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.emergency_dto import EmergencyRequestObject, EmergencyRequestInput
from care_dto_builder.emergency_builder import EmergencyBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_emergency(self, info: Info, input: EmergencyRequestInput) -> SingleResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest
        from care_vehicles.models import Vehicle
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = None
        if input.vehicle_id:
            vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, is_deleted=False).first()

        emergency = EmergencyRequest.objects.create(
            user=user,
            vehicle=vehicle,
            emergency_type=input.emergency_type or 'OTHER',
            description=input.description,
            latitude=input.latitude,
            longitude=input.longitude,
            address=input.address,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=EmergencyBuilder.get_emergency_data(str(emergency.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def accept_emergency(self, info: Info, unique_id: str) -> SingleResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest
        from django.contrib.auth.models import User

        auth = info.context.auth
        emergency = EmergencyRequest.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not emergency:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        responder = User.objects.filter(pk=auth.user_id).first()
        emergency.responder = responder
        emergency.status = 'ACCEPTED'
        emergency.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=EmergencyBuilder.get_emergency_data(str(emergency.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_emergency_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest
        from django.utils import timezone

        emergency = EmergencyRequest.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not emergency:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        emergency.status = status
        if status == 'RESOLVED':
            emergency.resolved_at = timezone.now()
        emergency.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=EmergencyBuilder.get_emergency_data(str(emergency.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def cancel_emergency(self, info: Info, unique_id: str) -> SingleResponse[EmergencyRequestObject]:
        from care_emergency.models import EmergencyRequest

        auth = info.context.auth
        emergency = EmergencyRequest.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not emergency:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        emergency.status = 'CANCELLED'
        emergency.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=EmergencyBuilder.get_emergency_data(str(emergency.unique_id)),
        )
