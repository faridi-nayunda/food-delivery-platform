from care_dto.service_dto import ServiceRecordObject


class ServiceBuilder:

    @staticmethod
    def get_service_record_data(unique_id: str):
        from care_services.models import ServiceRecord
        rec = ServiceRecord.objects.filter(unique_id=unique_id).select_related('vehicle', 'garage').first()
        if not rec:
            return None

        return ServiceRecordObject(
            unique_id=str(rec.unique_id),
            vehicle_id=str(rec.vehicle.unique_id),
            garage_id=str(rec.garage.unique_id) if rec.garage else None,
            service_name=rec.service_name,
            service_name_en=rec.service_name_en,
            category=rec.category,
            description=rec.description,
            cost=float(rec.cost),
            mileage_at_service=rec.mileage_at_service,
            service_date=str(rec.service_date) if rec.service_date else None,
            receipt_url=rec.receipt_url,
            is_active=rec.is_active,
            created_at=str(rec.created_at) if rec.created_at else None,
        )
