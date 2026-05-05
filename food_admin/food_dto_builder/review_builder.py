from food_dto.review_dto import ReviewObject
from food_dto_builder.account_builder import AccountBuilder
from food_dto_builder.restaurant_builder import RestaurantBuilder
from food_dto_builder.order_builder import OrderBuilder


class ReviewBuilder:

    @staticmethod
    def get_review_data(unique_id: str):
        from food_reviews.models import Review
        review = Review.objects.filter(unique_id=unique_id).first()
        if not review:
            return None
            
        customer_profile = None
        if hasattr(review.customer, 'user_profile'):
            customer_profile = AccountBuilder.get_user_data(str(review.customer.user_profile.unique_id))
            
        return ReviewObject(
            unique_id=str(review.unique_id),
            order=OrderBuilder.get_order_data(str(review.order.unique_id)),
            customer=customer_profile,
            restaurant=RestaurantBuilder.get_restaurant_data(str(review.restaurant.unique_id)),
            rating=review.rating,
            comment=review.comment,
            created_at=review.created_at.isoformat() if review.created_at else "",
            is_active=review.is_active,
        )
