from care_dto.vehicle_dto import VehicleObject


class VehicleBuilder:

    @staticmethod
    def get_vehicle_data(unique_id: str):
        from care_vehicles.models import Vehicle
        v = Vehicle.objects.filter(unique_id=unique_id).first()
        if not v:
            return None
        return VehicleObject(
            unique_id=str(v.unique_id),
            owner_id=str(v.owner_id),
            make=v.make,
            model=v.model,
            year=v.year,
            plate_number=v.plate_number,
            mileage=v.mileage,
            fuel_type=v.fuel_type,
            color=v.color,
            engine_size=v.engine_size,
            transmission=v.transmission,
            image_url=v.image_url,
            status=v.status,
            is_active=v.is_active,
            created_at=str(v.created_at) if v.created_at else None,
        )
