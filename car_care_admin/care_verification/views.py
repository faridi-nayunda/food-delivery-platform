import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.verification_dto import VerificationRequestObject, VerificationRequestInput
from care_dto_builder.verification_builder import VerificationBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def submit_verification(self, info: Info, input: VerificationRequestInput) -> SingleResponse[VerificationRequestObject]:
        from care_verification.models import VerificationRequest
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        verification = VerificationRequest.objects.create(
            requester=user,
            entity_type=input.entity_type,
            entity_id=input.entity_id,
            document_urls=input.document_urls,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=VerificationBuilder.get_verification_data(str(verification.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_verifications'])
    def approve_verification(self, info: Info, unique_id: str) -> SingleResponse[VerificationRequestObject]:
        from care_verification.models import VerificationRequest
        from django.contrib.auth.models import User
        from django.utils import timezone

        auth = info.context.auth
        verification = VerificationRequest.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not verification:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        reviewer = User.objects.filter(pk=auth.user_id).first()
        verification.status = 'APPROVED'
        verification.reviewed_by = reviewer
        verification.reviewed_at = timezone.now()
        verification.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=VerificationBuilder.get_verification_data(str(verification.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_verifications'])
    def reject_verification(self, info: Info, unique_id: str, reason: str) -> SingleResponse[VerificationRequestObject]:
        from care_verification.models import VerificationRequest
        from django.contrib.auth.models import User
        from django.utils import timezone

        auth = info.context.auth
        verification = VerificationRequest.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not verification:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        reviewer = User.objects.filter(pk=auth.user_id).first()
        verification.status = 'REJECTED'
        verification.reviewed_by = reviewer
        verification.reviewed_at = timezone.now()
        verification.rejection_reason = reason
        verification.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=VerificationBuilder.get_verification_data(str(verification.unique_id)),
        )
