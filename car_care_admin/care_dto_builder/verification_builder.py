from care_dto.verification_dto import VerificationRequestObject


class VerificationBuilder:

    @staticmethod
    def get_verification_data(unique_id: str):
        from care_verification.models import VerificationRequest
        v = VerificationRequest.objects.filter(unique_id=unique_id).select_related(
            'requester', 'reviewed_by',
        ).first()
        if not v:
            return None
        return VerificationRequestObject(
            unique_id=str(v.unique_id),
            requester_id=str(v.requester_id),
            entity_type=v.entity_type,
            entity_id=v.entity_id,
            document_urls=v.document_urls,
            status=v.status,
            reviewed_by=str(v.reviewed_by_id) if v.reviewed_by else None,
            reviewed_at=str(v.reviewed_at) if v.reviewed_at else None,
            rejection_reason=v.rejection_reason,
            is_active=v.is_active,
            created_at=str(v.created_at) if v.created_at else None,
        )
