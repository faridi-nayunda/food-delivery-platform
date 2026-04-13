from care_dto.vehicles_dto import VehicleObject


class VehiclesBuilder:

    @staticmethod
    def get_vehicle_data(unique_id: str):
        from care_vehicles.models import Vehicle
        vehicle = Vehicle.objects.filter(unique_id=unique_id).select_related('owner').first()
        if not vehicle:
            return None

        owner_profile = getattr(vehicle.owner, 'user_profile', None)
        owner_name = f'{vehicle.owner.first_name} {vehicle.owner.last_name}'.strip()

        return VehicleObject(
            unique_id=str(vehicle.unique_id),
            owner_unique_id=str(owner_profile.unique_id) if owner_profile else '',
            owner_name=owner_name,
            make=vehicle.make,
            model=vehicle.model,
            year=vehicle.year,
            plate_number=vehicle.plate_number,
            color=vehicle.color,
            mileage=vehicle.mileage,
            vin=vehicle.vin,
            engine_size=vehicle.engine_size,
            fuel_type=vehicle.fuel_type,
            transmission=vehicle.transmission,
            image_url=vehicle.image_url,
            status=vehicle.status,
            is_active=vehicle.is_active,
        )
