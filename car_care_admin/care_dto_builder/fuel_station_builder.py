from care_dto.fuel_station_dto import FuelStationObject


class FuelStationBuilder:

    @staticmethod
    def get_fuel_station_data(unique_id: str):
        from care_fuel_stations.models import FuelStation
        f = FuelStation.objects.filter(unique_id=unique_id).first()
        if not f:
            return None
        return FuelStationObject(
            unique_id=str(f.unique_id),
            name=f.name,
            brand=f.brand,
            address=f.address,
            city=f.city,
            latitude=f.latitude,
            longitude=f.longitude,
            has_diesel=f.has_diesel,
            has_petrol=f.has_petrol,
            has_ev=f.has_ev,
            price_per_liter=float(f.price_per_liter) if f.price_per_liter else None,
            is_active=f.is_active,
            created_at=str(f.created_at) if f.created_at else None,
        )
