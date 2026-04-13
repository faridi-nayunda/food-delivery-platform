from care_dto.maintenance_dto import MaintenanceScheduleObject


class MaintenanceBuilder:

    @staticmethod
    def get_maintenance_schedule_data(unique_id: str):
        from care_maintenance.models import MaintenanceSchedule
        ms = MaintenanceSchedule.objects.filter(unique_id=unique_id).select_related('vehicle').first()
        if not ms:
            return None

        return MaintenanceScheduleObject(
            unique_id=str(ms.unique_id),
            vehicle_id=str(ms.vehicle.unique_id),
            service_name=ms.service_name,
            service_name_en=ms.service_name_en,
            km_interval=ms.km_interval,
            month_interval=ms.month_interval,
            last_service_date=str(ms.last_service_date) if ms.last_service_date else None,
            last_service_mileage=ms.last_service_mileage,
            next_due_date=str(ms.next_due_date) if ms.next_due_date else None,
            next_due_mileage=ms.next_due_mileage,
            is_overdue=ms.is_overdue,
            is_active=ms.is_active,
            created_at=str(ms.created_at) if ms.created_at else None,
        )
