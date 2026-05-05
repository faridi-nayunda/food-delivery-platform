from food_dto.restaurant_dto import RestaurantObject, RestaurantOperatingHoursObject
from food_dto_builder.account_builder import AccountBuilder


class RestaurantBuilder:

    @staticmethod
    def get_restaurant_operating_hours_data(unique_id: str):
        from food_restaurants.models import RestaurantOperatingHours
        hours = RestaurantOperatingHours.objects.filter(unique_id=unique_id).first()
        if not hours:
            return None
        return RestaurantOperatingHoursObject(
            unique_id=str(hours.unique_id),
            day=hours.day,
            open_time=hours.open_time.strftime('%H:%M'),
            close_time=hours.close_time.strftime('%H:%M'),
            is_closed=hours.is_closed,
        )

    @staticmethod
    def get_restaurant_data(unique_id: str):
        from food_restaurants.models import Restaurant
        restaurant = Restaurant.objects.filter(unique_id=unique_id).first()
        if not restaurant:
            return None

        owner_profile = None
        if hasattr(restaurant.owner, 'user_profile'):
            owner_profile = AccountBuilder.get_user_data(str(restaurant.owner.user_profile.unique_id))

        hours = []
        for h in restaurant.operating_hours.all():
            h_data = RestaurantBuilder.get_restaurant_operating_hours_data(str(h.unique_id))
            if h_data:
                hours.append(h_data)

        return RestaurantObject(
            unique_id=str(restaurant.unique_id),
            owner=owner_profile,
            name=restaurant.name,
            slug=restaurant.slug,
            description=restaurant.description,
            category=restaurant.category,
            status=restaurant.status,
            logo=restaurant.logo,
            cover_image=restaurant.cover_image,
            address=restaurant.address,
            latitude=float(restaurant.latitude) if restaurant.latitude else None,
            longitude=float(restaurant.longitude) if restaurant.longitude else None,
            phone=restaurant.phone,
            email=restaurant.email,
            delivery_fee=float(restaurant.delivery_fee),
            min_order=float(restaurant.min_order),
            avg_prep_time=restaurant.avg_prep_time,
            rating=float(restaurant.rating),
            total_reviews=restaurant.total_reviews,
            is_featured=restaurant.is_featured,
            is_active=restaurant.is_active,
            operating_hours=hours,
        )
