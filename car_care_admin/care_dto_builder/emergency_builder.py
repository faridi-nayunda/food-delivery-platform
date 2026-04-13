from care_dto.emergency_dto import EmergencyRequestObject


class EmergencyBuilder:

    @staticmethod
    def get_emergency_data(unique_id: str):
        from care_emergency.models import EmergencyRequest
        e = EmergencyRequest.objects.filter(unique_id=unique_id).select_related(
            'user', 'vehicle', 'responder',
        ).first()
        if not e:
            return None
        return EmergencyRequestObject(
            unique_id=str(e.unique_id),
            user_id=str(e.user_id),
            vehicle_id=str(e.vehicle.unique_id) if e.vehicle else None,
            emergency_type=e.emergency_type,
            description=e.description,
            latitude=e.latitude,
            longitude=e.longitude,
            address=e.address,
            status=e.status,
            responder_id=str(e.responder_id) if e.responder else None,
            resolved_at=str(e.resolved_at) if e.resolved_at else None,
            is_active=e.is_active,
            created_at=str(e.created_at) if e.created_at else None,
        )
