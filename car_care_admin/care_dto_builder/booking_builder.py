from care_dto.booking_dto import BookingObject


class BookingBuilder:

    @staticmethod
    def get_booking_data(unique_id: str):
        from care_bookings.models import Booking
        booking = Booking.objects.filter(unique_id=unique_id).select_related(
            'user', 'garage', 'vehicle', 'service',
        ).first()
        if not booking:
            return None

        return BookingObject(
            unique_id=str(booking.unique_id),
            user_id=str(booking.user.pk),
            garage_id=str(booking.garage.unique_id) if booking.garage else None,
            vehicle_id=str(booking.vehicle.unique_id) if booking.vehicle else None,
            service_id=str(booking.service.unique_id) if booking.service else None,
            date=str(booking.date) if booking.date else None,
            time_slot=booking.time_slot,
            status=booking.status,
            notes=booking.notes,
            total_amount=float(booking.total_amount) if booking.total_amount else None,
            is_active=booking.is_active,
            created_at=str(booking.created_at) if booking.created_at else None,
        )
