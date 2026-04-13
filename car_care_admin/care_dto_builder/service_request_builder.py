from care_dto.service_request_dto import ServiceRequestObject


class ServiceRequestBuilder:

    @staticmethod
    def get_service_request_data(unique_id: str):
        from care_service_requests.models import ServiceRequest
        request = ServiceRequest.objects.filter(unique_id=unique_id).select_related(
            'requester', 'mechanic', 'vehicle',
        ).first()
        if not request:
            return None

        return ServiceRequestObject(
            unique_id=str(request.unique_id),
            requester_id=str(request.requester.pk),
            mechanic_id=str(request.mechanic.unique_id) if request.mechanic else None,
            vehicle_id=str(request.vehicle.unique_id) if request.vehicle else None,
            description=request.description,
            location=request.location,
            latitude=float(request.latitude) if request.latitude else None,
            longitude=float(request.longitude) if request.longitude else None,
            urgency=request.urgency,
            status=request.status,
            scheduled_date=str(request.scheduled_date) if request.scheduled_date else None,
            estimated_cost=float(request.estimated_cost) if request.estimated_cost else None,
            actual_cost=float(request.actual_cost) if request.actual_cost else None,
            notes=request.notes,
            is_active=request.is_active,
            created_at=str(request.created_at) if request.created_at else None,
        )
