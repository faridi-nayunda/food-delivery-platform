from food_dto.payment_dto import PaymentObject

class PaymentBuilder:

    @staticmethod
    def get_payment_data(unique_id: str):
        from food_payments.models import Payment
        payment = Payment.objects.filter(unique_id=unique_id).first()
        if not payment:
            return None
            
        return PaymentObject(
            unique_id=str(payment.unique_id),
            order_id=str(payment.order.unique_id),
            amount=float(payment.amount),
            method=payment.method,
            status=payment.status,
            transaction_id=payment.transaction_id,
            paid_at=payment.paid_at.isoformat() if payment.paid_at else None,
            created_at=payment.created_at.isoformat() if payment.created_at else "",
        )
