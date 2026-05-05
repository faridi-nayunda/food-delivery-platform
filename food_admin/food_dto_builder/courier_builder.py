from food_dto.courier_dto import CourierProfileObject, DeliveryAssignmentObject
from food_dto_builder.account_builder import AccountBuilder
from food_dto_builder.order_builder import OrderBuilder


class CourierBuilder:

    @staticmethod
    def get_courier_profile_data(unique_id: str):
        from food_couriers.models import CourierProfile
        profile = CourierProfile.objects.filter(unique_id=unique_id).first()
        if not profile:
            return None
            
        user_data = None
        if hasattr(profile.user, 'user_profile'):
            user_data = AccountBuilder.get_user_data(str(profile.user.user_profile.unique_id))
            
        return CourierProfileObject(
            unique_id=str(profile.unique_id),
            user=user_data,
            vehicle_type=profile.vehicle_type,
            license_number=profile.license_number,
            status=profile.status,
            current_lat=float(profile.current_lat) if profile.current_lat else None,
            current_lng=float(profile.current_lng) if profile.current_lng else None,
            total_deliveries=profile.total_deliveries,
            rating=float(profile.rating),
            is_active=profile.is_active,
        )

    @staticmethod
    def get_delivery_assignment_data(unique_id: str):
        from food_couriers.models import DeliveryAssignment
        assignment = DeliveryAssignment.objects.filter(unique_id=unique_id).first()
        if not assignment:
            return None
            
        return DeliveryAssignmentObject(
            unique_id=str(assignment.unique_id),
            order=OrderBuilder.get_order_data(str(assignment.order.unique_id)),
            courier=CourierBuilder.get_courier_profile_data(str(assignment.courier.unique_id)),
            status=assignment.status,
            picked_up_at=assignment.picked_up_at.isoformat() if assignment.picked_up_at else None,
            delivered_at=assignment.delivered_at.isoformat() if assignment.delivered_at else None,
            created_at=assignment.created_at.isoformat() if assignment.created_at else "",
        )
