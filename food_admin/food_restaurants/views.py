import strawberry
from strawberry.types import Info
from django.contrib.auth.models import User
from django.utils.text import slugify
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.restaurant_dto import RestaurantObject, RestaurantInput, RestaurantOperatingHoursInput
from food_dto.enums import RestaurantStatus
from food_dto_builder.restaurant_builder import RestaurantBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_restaurants'])
    def create_restaurant(self, info: Info, input: RestaurantInput) -> SingleResponse[RestaurantObject]:
        from food_restaurants.models import Restaurant
        
        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()

        base_slug = slugify(input.name)
        slug = base_slug
        counter = 1
        while Restaurant.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1

        restaurant = Restaurant.objects.create(
            owner=user,
            name=input.name,
            slug=slug,
            description=input.description or "",
            category=input.category.value,
            address=input.address,
            latitude=input.latitude,
            longitude=input.longitude,
            phone=input.phone or "",
            email=input.email or "",
            delivery_fee=input.delivery_fee if input.delivery_fee is not None else 0.0,
            min_order=input.min_order if input.min_order is not None else 0.0,
            avg_prep_time=input.avg_prep_time if input.avg_prep_time is not None else 30,
        )
        
        if input.logo:
            restaurant.logo = input.logo
        if input.cover_image:
            restaurant.cover_image = input.cover_image
            
        restaurant.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=RestaurantBuilder.get_restaurant_data(str(restaurant.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_restaurants'])
    def update_restaurant(self, info: Info, input: RestaurantInput) -> SingleResponse[RestaurantObject]:
        from food_restaurants.models import Restaurant
        
        restaurant = Restaurant.objects.filter(unique_id=input.unique_id, is_deleted=False).first()
        if not restaurant:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and restaurant.owner.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to update this restaurant"), data=None)

        restaurant.name = input.name
        if input.description is not None:
            restaurant.description = input.description
        restaurant.category = input.category.value
        restaurant.address = input.address
        
        if input.latitude is not None:
            restaurant.latitude = input.latitude
        if input.longitude is not None:
            restaurant.longitude = input.longitude
        if input.phone is not None:
            restaurant.phone = input.phone
        if input.email is not None:
            restaurant.email = input.email
        if input.delivery_fee is not None:
            restaurant.delivery_fee = input.delivery_fee
        if input.min_order is not None:
            restaurant.min_order = input.min_order
        if input.avg_prep_time is not None:
            restaurant.avg_prep_time = input.avg_prep_time
        if input.logo:
            restaurant.logo = input.logo
        if input.cover_image:
            restaurant.cover_image = input.cover_image
            
        restaurant.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=RestaurantBuilder.get_restaurant_data(str(restaurant.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_restaurants'])
    def update_restaurant_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[RestaurantObject]:
        from food_restaurants.models import Restaurant
        
        restaurant = Restaurant.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not restaurant:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        auth = info.context.auth
        # Only super_admin can approve/suspend
        if not auth.is_super_admin and status in [RestaurantStatus.ACTIVE.value, RestaurantStatus.SUSPENDED.value]:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to change to this status"), data=None)
            
        if not auth.is_super_admin and restaurant.owner.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized"), data=None)

        restaurant.status = status
        restaurant.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=RestaurantBuilder.get_restaurant_data(str(restaurant.unique_id)),
        )
