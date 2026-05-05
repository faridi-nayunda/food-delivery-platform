import strawberry
from strawberry.types import Info
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.payment_dto import PaymentObject, PaymentInput
from food_dto_builder.payment_builder import PaymentBuilder
from food_dto.enums import PaymentStatus
from django.utils import timezone
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_payment(self, info: Info, input: PaymentInput) -> SingleResponse[PaymentObject]:
        from food_payments.models import Payment
        from food_orders.models import Order
        
        order = Order.objects.filter(unique_id=input.order_id, is_deleted=False).first()
        if not order:
            return SingleResponse(response=ResponseObjects.get_response(9, "Order not found"), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and order.customer.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Unauthorized"), data=None)

        # In a real app, this would integrate with a payment gateway (Stripe/Mpesa)
        # For this prototype, we mock success
        
        payment = Payment.objects.create(
            order=order,
            amount=input.amount,
            method=input.method.value,
            status=PaymentStatus.COMPLETED.value,
            paid_at=timezone.now()
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=PaymentBuilder.get_payment_data(str(payment.unique_id)),
        )
