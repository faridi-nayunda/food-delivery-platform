import strawberry
from strawberry.types import Info
from django.contrib.auth.models import User
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.courier_dto import CourierProfileObject, CourierProfileInput, DeliveryAssignmentObject
from food_dto_builder.courier_builder import CourierBuilder
from service_auth.decorators import authenticated_required, login_required
from food_dto.enums import CourierStatus, DeliveryStatus, OrderStatus
from django.utils import timezone


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def update_courier_profile(self, info: Info, input: CourierProfileInput) -> SingleResponse[CourierProfileObject]:
        from food_couriers.models import CourierProfile
        
        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()

        profile, created = CourierProfile.objects.get_or_create(
            user=user,
            defaults={
                'vehicle_type': input.vehicle_type,
                'license_number': input.license_number or "",
            }
        )

        if not created:
            profile.vehicle_type = input.vehicle_type
            if input.license_number:
                profile.license_number = input.license_number
            if input.current_lat is not None:
                profile.current_lat = input.current_lat
            if input.current_lng is not None:
                profile.current_lng = input.current_lng
            profile.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=CourierBuilder.get_courier_profile_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_courier_status(self, info: Info, status: CourierStatus) -> SingleResponse[CourierProfileObject]:
        from food_couriers.models import CourierProfile
        
        auth = info.context.auth
        profile = CourierProfile.objects.filter(user__pk=auth.user_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9, "Courier profile not found"), data=None)

        profile.status = status.value
        profile.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=CourierBuilder.get_courier_profile_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_couriers'])
    def assign_delivery(self, info: Info, order_id: str, courier_id: str) -> SingleResponse[DeliveryAssignmentObject]:
        from food_orders.models import Order
        from food_couriers.models import CourierProfile, DeliveryAssignment
        
        order = Order.objects.filter(unique_id=order_id, is_deleted=False).first()
        courier = CourierProfile.objects.filter(unique_id=courier_id, is_deleted=False).first()
        
        if not order or not courier:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        assignment, _ = DeliveryAssignment.objects.get_or_create(
            order=order,
            defaults={
                'courier': courier,
                'status': DeliveryStatus.ASSIGNED.value
            }
        )
        
        assignment.courier = courier
        assignment.status = DeliveryStatus.ASSIGNED.value
        assignment.save()

        # Update order status
        order.status = OrderStatus.READY_FOR_PICKUP.value
        order.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=CourierBuilder.get_delivery_assignment_data(str(assignment.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_delivery_status(self, info: Info, assignment_id: str, status: DeliveryStatus) -> SingleResponse[DeliveryAssignmentObject]:
        from food_couriers.models import DeliveryAssignment
        from food_orders.models import OrderStatusHistory
        
        assignment = DeliveryAssignment.objects.filter(unique_id=assignment_id, is_deleted=False).first()
        if not assignment:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and assignment.courier.user.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Unauthorized"), data=None)

        assignment.status = status.value
        
        order = assignment.order
        if status == DeliveryStatus.PICKED_UP:
            assignment.picked_up_at = timezone.now()
            order.status = OrderStatus.PICKED_UP.value
        elif status == DeliveryStatus.DELIVERING:
            order.status = OrderStatus.DELIVERING.value
        elif status == DeliveryStatus.DELIVERED:
            assignment.delivered_at = timezone.now()
            order.status = OrderStatus.DELIVERED.value
            # Update courier stats
            courier = assignment.courier
            courier.total_deliveries += 1
            courier.status = CourierStatus.AVAILABLE.value
            courier.save()
            
        assignment.save()
        order.save()

        OrderStatusHistory.objects.create(
            order=order,
            status=order.status,
            note=f"Courier updated delivery status to {status.value}",
            changed_by=assignment.courier.user
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=CourierBuilder.get_delivery_assignment_data(str(assignment.unique_id)),
        )
