import strawberry
from strawberry.types import Info
from django.contrib.auth.models import User
from django.db.models import Avg
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.review_dto import ReviewObject, ReviewInput
from food_dto_builder.review_builder import ReviewBuilder
from service_auth.decorators import authenticated_required
from food_dto.enums import OrderStatus


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_review(self, info: Info, input: ReviewInput) -> SingleResponse[ReviewObject]:
        from food_reviews.models import Review
        from food_orders.models import Order
        
        order = Order.objects.filter(unique_id=input.order_id, is_deleted=False).first()
        if not order:
            return SingleResponse(response=ResponseObjects.get_response(9, "Order not found"), data=None)

        auth = info.context.auth
        if order.customer.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to review this order"), data=None)

        if order.status != OrderStatus.DELIVERED.value:
            return SingleResponse(response=ResponseObjects.get_response(0, "Can only review delivered orders"), data=None)
            
        if Review.objects.filter(order=order).exists():
            return SingleResponse(response=ResponseObjects.get_response(4, "Order already reviewed"), data=None)

        user = User.objects.filter(pk=auth.user_id).first()

        review = Review.objects.create(
            order=order,
            customer=user,
            restaurant=order.restaurant,
            rating=max(1, min(5, input.rating)),  # Ensure 1-5
            comment=input.comment or ""
        )

        # Update restaurant average rating
        restaurant = order.restaurant
        agg = Review.objects.filter(restaurant=restaurant, is_deleted=False).aggregate(Avg('rating'))
        if agg['rating__avg']:
            restaurant.rating = agg['rating__avg']
        restaurant.total_reviews += 1
        restaurant.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ReviewBuilder.get_review_data(str(review.unique_id)),
        )
