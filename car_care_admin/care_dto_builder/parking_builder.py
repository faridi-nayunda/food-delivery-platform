from care_dto.parking_dto import ParkingSpotObject, ParkingReservationObject


class ParkingBuilder:

    @staticmethod
    def get_parking_spot_data(unique_id: str):
        from care_parking.models import ParkingSpot
        p = ParkingSpot.objects.filter(unique_id=unique_id).first()
        if not p:
            return None
        return ParkingSpotObject(
            unique_id=str(p.unique_id),
            name=p.name,
            address=p.address,
            city=p.city,
            latitude=p.latitude,
            longitude=p.longitude,
            capacity=p.capacity,
            available_spots=p.available_spots,
            price_per_hour=p.price_per_hour,
            parking_type=p.parking_type,
            is_active=p.is_active,
            created_at=str(p.created_at) if p.created_at else None,
        )

    @staticmethod
    def get_parking_reservation_data(unique_id: str):
        from care_parking.models import ParkingReservation
        r = ParkingReservation.objects.filter(unique_id=unique_id).select_related(
            'user', 'parking', 'vehicle',
        ).first()
        if not r:
            return None
        return ParkingReservationObject(
            unique_id=str(r.unique_id),
            user_id=str(r.user_id),
            parking_id=str(r.parking.unique_id) if r.parking else None,
            vehicle_id=str(r.vehicle.unique_id) if r.vehicle else None,
            start_time=str(r.start_time) if r.start_time else None,
            end_time=str(r.end_time) if r.end_time else None,
            status=r.status,
            total_cost=float(r.total_cost) if r.total_cost else None,
            created_at=str(r.created_at) if r.created_at else None,
        )
