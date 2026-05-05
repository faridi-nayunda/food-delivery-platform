from food_dto.order_dto import OrderObject, OrderItemObject, OrderStatusHistoryObject
from food_dto_builder.account_builder import AccountBuilder
from food_dto_builder.restaurant_builder import RestaurantBuilder
from food_dto_builder.menu_builder import MenuBuilder


class OrderBuilder:

    @staticmethod
    def get_order_item_data(unique_id: str):
        from food_orders.models import OrderItem
        item = OrderItem.objects.filter(unique_id=unique_id).first()
        if not item:
            return None
        return OrderItemObject(
            unique_id=str(item.unique_id),
            menu_item=MenuBuilder.get_menu_item_data(str(item.menu_item.unique_id)),
            quantity=item.quantity,
            unit_price=float(item.unit_price),
            total_price=float(item.total_price),
            notes=item.notes,
        )

    @staticmethod
    def get_order_status_history_data(unique_id: str):
        from food_orders.models import OrderStatusHistory
        history = OrderStatusHistory.objects.filter(unique_id=unique_id).first()
        if not history:
            return None
            
        changed_by_user = None
        if history.changed_by and hasattr(history.changed_by, 'user_profile'):
            changed_by_user = AccountBuilder.get_user_data(str(history.changed_by.user_profile.unique_id))
            
        return OrderStatusHistoryObject(
            unique_id=str(history.unique_id),
            status=history.status,
            note=history.note,
            changed_by=changed_by_user,
            created_at=history.created_at.isoformat() if history.created_at else "",
        )

    @staticmethod
    def get_order_data(unique_id: str):
        from food_orders.models import Order
        order = Order.objects.filter(unique_id=unique_id).first()
        if not order:
            return None

        customer_profile = None
        if hasattr(order.customer, 'user_profile'):
            customer_profile = AccountBuilder.get_user_data(str(order.customer.user_profile.unique_id))

        items = []
        for item in order.items.filter(is_deleted=False):
            item_data = OrderBuilder.get_order_item_data(str(item.unique_id))
            if item_data:
                items.append(item_data)

        history = []
        for h in order.status_history.filter(is_deleted=False).order_by('-created_at'):
            h_data = OrderBuilder.get_order_status_history_data(str(h.unique_id))
            if h_data:
                history.append(h_data)

        return OrderObject(
            unique_id=str(order.unique_id),
            customer=customer_profile,
            restaurant=RestaurantBuilder.get_restaurant_data(str(order.restaurant.unique_id)),
            status=order.status,
            order_number=order.order_number,
            subtotal=float(order.subtotal),
            delivery_fee=float(order.delivery_fee),
            total=float(order.total),
            delivery_address=order.delivery_address,
            delivery_lat=float(order.delivery_lat) if order.delivery_lat else None,
            delivery_lng=float(order.delivery_lng) if order.delivery_lng else None,
            notes=order.notes,
            estimated_delivery=order.estimated_delivery.isoformat() if order.estimated_delivery else None,
            created_at=order.created_at.isoformat() if order.created_at else "",
            items=items,
            history=history,
        )
