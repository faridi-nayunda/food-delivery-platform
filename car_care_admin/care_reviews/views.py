import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.review_dto import ReviewObject, ReviewInput
from care_dto_builder.review_builder import ReviewBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_review(self, info: Info, input: ReviewInput) -> SingleResponse[ReviewObject]:
        from care_reviews.models import Review
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        garage = None
        mechanic = None
        yard = None

        if input.garage_id:
            from care_garages.models import Garage
            garage = Garage.objects.filter(unique_id=input.garage_id, is_deleted=False).first()

        if input.mechanic_id:
            from care_mechanics.models import MechanicProfile
            mechanic = MechanicProfile.objects.filter(unique_id=input.mechanic_id, is_deleted=False).first()

        if input.yard_id:
            from care_yards.models import Yard
            yard = Yard.objects.filter(unique_id=input.yard_id, is_deleted=False).first()

        review = Review.objects.create(
            reviewer=user,
            garage=garage,
            mechanic=mechanic,
            yard=yard,
            rating=input.rating,
            comment=input.comment,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ReviewBuilder.get_review_data(str(review.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_review(self, info: Info, input: ReviewInput) -> SingleResponse[ReviewObject]:
        from care_reviews.models import Review

        auth = info.context.auth
        review = Review.objects.filter(
            unique_id=input.unique_id, reviewer__pk=auth.user_id, is_deleted=False,
        ).first()
        if not review:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.rating is not None:
            review.rating = input.rating
        if input.comment is not None:
            review.comment = input.comment

        review.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ReviewBuilder.get_review_data(str(review.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_review(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_reviews.models import Review

        auth = info.context.auth
        # Allow owner or admin (can_manage_services) to delete
        review = Review.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not review:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        # Check ownership or admin permission
        is_owner = review.reviewer_id == auth.user_id
        is_admin = hasattr(auth, 'permissions') and 'can_manage_services' in auth.permissions
        if not is_owner and not is_admin:
            return SingleResponse(response=ResponseObjects.get_response(0), data=None)

        review.is_deleted = True
        review.is_active = False
        review.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
