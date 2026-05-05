import strawberry
from strawberry.types import Info
from typing import Optional
from django.contrib.auth.models import User
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.order_dto import OrderObject, OrderInput
from food_dto.enums import OrderStatus, RestaurantStatus
from food_dto_builder.order_builder import OrderBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_order(self, info: Info, input: OrderInput) -> SingleResponse[OrderObject]:
        from food_orders.models import Order, OrderItem, OrderStatusHistory
        from food_restaurants.models import Restaurant
        from food_menus.models import MenuItem
        
        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()

        restaurant = Restaurant.objects.filter(unique_id=input.restaurant_id, is_deleted=False).first()
        if not restaurant:
            return SingleResponse(response=ResponseObjects.get_response(9, "Restaurant not found"), data=None)

        if restaurant.status != RestaurantStatus.ACTIVE.value:
            return SingleResponse(response=ResponseObjects.get_response(14), data=None)

        subtotal = 0.0
        order_items_data = []

        for item_input in input.items:
            menu_item = MenuItem.objects.filter(unique_id=item_input.menu_item_id, restaurant=restaurant, is_deleted=False).first()
            if not menu_item:
                return SingleResponse(response=ResponseObjects.get_response(9, f"Menu item not found: {item_input.menu_item_id}"), data=None)
            
            unit_price = float(menu_item.price)
            item_total = unit_price * item_input.quantity
            subtotal += item_total
            
            order_items_data.append({
                'menu_item': menu_item,
                'quantity': item_input.quantity,
                'unit_price': unit_price,
                'total_price': item_total,
                'notes': item_input.notes or ""
            })

        if subtotal < float(restaurant.min_order):
            return SingleResponse(response=ResponseObjects.get_response(15), data=None)

        delivery_fee = float(restaurant.delivery_fee)
        total = subtotal + delivery_fee

        order = Order.objects.create(
            customer=user,
            restaurant=restaurant,
            status=OrderStatus.PENDING.value,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            total=total,
            delivery_address=input.delivery_address,
            delivery_lat=input.delivery_lat,
            delivery_lng=input.delivery_lng,
            notes=input.notes or ""
        )

        for item_data in order_items_data:
            OrderItem.objects.create(
                order=order,
                menu_item=item_data['menu_item'],
                quantity=item_data['quantity'],
                unit_price=item_data['unit_price'],
                total_price=item_data['total_price'],
                notes=item_data['notes']
            )

        OrderStatusHistory.objects.create(
            order=order,
            status=OrderStatus.PENDING.value,
            note="Order placed by customer",
            changed_by=user
        )

        return SingleResponse(
            response=ResponseObjects.get_response(13),
            data=OrderBuilder.get_order_data(str(order.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_order_status(self, info: Info, unique_id: str, status: str, note: Optional[str] = None) -> SingleResponse[OrderObject]:
        from food_orders.models import Order, OrderStatusHistory
        
        order = Order.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not order:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        
        # Security check based on status change rules (simplified)
        if not auth.is_super_admin:
            if auth.profile_type == 'CUSTOMER':
                # Customer can only cancel pending orders
                if order.customer.pk != auth.user_id or status != OrderStatus.CANCELLED.value or order.status != OrderStatus.PENDING.value:
                    return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to cancel order"), data=None)
            elif auth.profile_type == 'MERCHANT':
                if order.restaurant.owner.pk != auth.user_id:
                    return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized"), data=None)

        order.status = status
        order.save()

        OrderStatusHistory.objects.create(
            order=order,
            status=status,
            note=note or f"Status updated to {status}",
            changed_by=user
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=OrderBuilder.get_order_data(str(order.unique_id)),
        )
