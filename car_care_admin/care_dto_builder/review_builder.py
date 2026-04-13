from care_dto.review_dto import ReviewObject


class ReviewBuilder:

    @staticmethod
    def get_review_data(unique_id: str):
        from care_reviews.models import Review
        r = Review.objects.filter(unique_id=unique_id).select_related(
            'reviewer', 'garage', 'mechanic', 'yard',
        ).first()
        if not r:
            return None
        return ReviewObject(
            unique_id=str(r.unique_id),
            reviewer_id=str(r.reviewer_id),
            garage_id=str(r.garage.unique_id) if r.garage else None,
            mechanic_id=str(r.mechanic.unique_id) if r.mechanic else None,
            yard_id=str(r.yard.unique_id) if r.yard else None,
            rating=r.rating,
            comment=r.comment,
            created_at=str(r.created_at) if r.created_at else None,
        )
