import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.mechanic_dto import MechanicProfileObject, MechanicProfileInput
from care_dto_builder.mechanic_builder import MechanicBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_mechanic_profile(self, info: Info, input: MechanicProfileInput) -> SingleResponse[MechanicProfileObject]:
        from care_mechanics.models import MechanicProfile
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if MechanicProfile.objects.filter(user=user, is_deleted=False).exists():
            return SingleResponse(response=ResponseObjects.get_response(2, 'Mechanic profile already exists.'), data=None)

        profile = MechanicProfile.objects.create(
            user=user,
            bio=input.bio,
            experience_years=input.experience_years,
            specialties=input.specialties,
            service_regions=input.service_regions,
            has_workshop=input.has_workshop if input.has_workshop is not None else False,
            workshop_address=input.workshop_address,
            comes_to_home=input.comes_to_home if input.comes_to_home is not None else True,
            hourly_rate=input.hourly_rate,
            cover_image_url=input.cover_image_url,
            latitude=input.latitude,
            longitude=input.longitude,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MechanicBuilder.get_mechanic_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_mechanic_profile(self, info: Info, input: MechanicProfileInput) -> SingleResponse[MechanicProfileObject]:
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        profile = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.bio is not None:
            profile.bio = input.bio
        if input.experience_years is not None:
            profile.experience_years = input.experience_years
        if input.specialties is not None:
            profile.specialties = input.specialties
        if input.service_regions is not None:
            profile.service_regions = input.service_regions
        if input.has_workshop is not None:
            profile.has_workshop = input.has_workshop
        if input.workshop_address is not None:
            profile.workshop_address = input.workshop_address
        if input.comes_to_home is not None:
            profile.comes_to_home = input.comes_to_home
        if input.hourly_rate is not None:
            profile.hourly_rate = input.hourly_rate
        if input.cover_image_url is not None:
            profile.cover_image_url = input.cover_image_url
        if input.latitude is not None:
            profile.latitude = input.latitude
        if input.longitude is not None:
            profile.longitude = input.longitude

        profile.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MechanicBuilder.get_mechanic_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def toggle_availability(self, info: Info) -> SingleResponse[MechanicProfileObject]:
        from care_mechanics.models import MechanicProfile

        auth = info.context.auth
        profile = MechanicProfile.objects.filter(user__pk=auth.user_id, is_deleted=False).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        profile.is_available = not profile.is_available
        profile.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MechanicBuilder.get_mechanic_data(str(profile.unique_id)),
        )
