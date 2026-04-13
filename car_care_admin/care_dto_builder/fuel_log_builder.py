from care_dto.fuel_log_dto import FuelLogObject


class FuelLogBuilder:

    @staticmethod
    def get_fuel_log_data(unique_id: str):
        from care_fuel_logs.models import FuelLog
        log = FuelLog.objects.filter(unique_id=unique_id).select_related('vehicle').first()
        if not log:
            return None

        return FuelLogObject(
            unique_id=str(log.unique_id),
            vehicle_id=str(log.vehicle.unique_id),
            liters=float(log.liters),
            cost_per_liter=float(log.cost_per_liter),
            total_cost=float(log.total_cost),
            mileage=log.mileage,
            station=log.station,
            date=str(log.date) if log.date else None,
            notes=log.notes,
            created_at=str(log.created_at) if log.created_at else None,
        )
