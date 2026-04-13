from care_dto.mechanic_dto import MechanicProfileObject


class MechanicBuilder:

    @staticmethod
    def get_mechanic_data(unique_id: str):
        from care_mechanics.models import MechanicProfile
        mechanic = MechanicProfile.objects.filter(unique_id=unique_id).select_related('user').first()
        if not mechanic:
            return None

        return MechanicProfileObject(
            unique_id=str(mechanic.unique_id),
            user_id=str(mechanic.user.pk),
            bio=mechanic.bio,
            experience_years=mechanic.experience_years,
            specialties=mechanic.specialties,
            service_regions=mechanic.service_regions,
            has_workshop=mechanic.has_workshop,
            workshop_address=mechanic.workshop_address,
            comes_to_home=mechanic.comes_to_home,
            hourly_rate=float(mechanic.hourly_rate) if mechanic.hourly_rate else None,
            is_available=mechanic.is_available,
            is_verified=mechanic.is_verified,
            rating=float(mechanic.rating),
            review_count=mechanic.review_count,
            cover_image_url=mechanic.cover_image_url,
            latitude=float(mechanic.latitude) if mechanic.latitude else None,
            longitude=float(mechanic.longitude) if mechanic.longitude else None,
            is_active=mechanic.is_active,
            created_at=str(mechanic.created_at) if mechanic.created_at else None,
        )
