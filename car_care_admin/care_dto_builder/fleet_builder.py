from care_dto.fleet_dto import DriverObject, DriverAssignmentObject


class FleetBuilder:

    @staticmethod
    def get_driver_data(unique_id: str):
        from care_fleet.models import Driver
        d = Driver.objects.filter(unique_id=unique_id).select_related('owner').first()
        if not d:
            return None
        return DriverObject(
            unique_id=str(d.unique_id),
            owner_id=str(d.owner_id),
            name=d.name,
            phone=d.phone,
            license_number=d.license_number,
            license_expiry=str(d.license_expiry) if d.license_expiry else None,
            is_active=d.is_active,
            avatar_url=d.avatar_url,
            created_at=str(d.created_at) if d.created_at else None,
        )

    @staticmethod
    def get_assignment_data(unique_id: str):
        from care_fleet.models import DriverAssignment
        a = DriverAssignment.objects.filter(unique_id=unique_id).select_related(
            'driver', 'vehicle',
        ).first()
        if not a:
            return None
        return DriverAssignmentObject(
            unique_id=str(a.unique_id),
            driver_id=str(a.driver.unique_id) if a.driver else None,
            vehicle_id=str(a.vehicle.unique_id) if a.vehicle else None,
            start_date=str(a.start_date) if a.start_date else None,
            end_date=str(a.end_date) if a.end_date else None,
            is_active=a.is_active,
            created_at=str(a.created_at) if a.created_at else None,
        )
