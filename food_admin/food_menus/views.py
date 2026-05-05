import strawberry
from strawberry.types import Info
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.menu_dto import MenuCategoryObject, MenuItemObject, MenuCategoryInput, MenuItemInput
from food_dto_builder.menu_builder import MenuBuilder
from service_auth.decorators import login_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_menus'])
    def create_menu_category(self, info: Info, input: MenuCategoryInput) -> SingleResponse[MenuCategoryObject]:
        from food_menus.models import MenuCategory
        from food_restaurants.models import Restaurant
        
        restaurant = Restaurant.objects.filter(unique_id=input.restaurant_id, is_deleted=False).first()
        if not restaurant:
            return SingleResponse(response=ResponseObjects.get_response(9, "Restaurant not found"), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and restaurant.owner.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to manage this menu"), data=None)

        category = MenuCategory.objects.create(
            restaurant=restaurant,
            name=input.name,
            description=input.description or "",
            sort_order=input.sort_order,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MenuBuilder.get_menu_category_data(str(category.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_menus'])
    def create_menu_item(self, info: Info, input: MenuItemInput) -> SingleResponse[MenuItemObject]:
        from food_menus.models import MenuItem, MenuCategory
        from food_restaurants.models import Restaurant
        
        restaurant = Restaurant.objects.filter(unique_id=input.restaurant_id, is_deleted=False).first()
        category = MenuCategory.objects.filter(unique_id=input.category_id, is_deleted=False).first()
        
        if not restaurant or not category:
            return SingleResponse(response=ResponseObjects.get_response(9, "Restaurant or Category not found"), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and restaurant.owner.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to manage this menu"), data=None)

        item = MenuItem.objects.create(
            category=category,
            restaurant=restaurant,
            name=input.name,
            description=input.description or "",
            price=input.price,
            image=input.image,
            status=input.status.value,
            is_popular=input.is_popular,
            prep_time=input.prep_time,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MenuBuilder.get_menu_item_data(str(item.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_menus'])
    def update_menu_item(self, info: Info, input: MenuItemInput) -> SingleResponse[MenuItemObject]:
        from food_menus.models import MenuItem
        
        item = MenuItem.objects.filter(unique_id=input.unique_id, is_deleted=False).select_related('restaurant').first()
        if not item:
            return SingleResponse(response=ResponseObjects.get_response(9, "Menu item not found"), data=None)

        auth = info.context.auth
        if not auth.is_super_admin and item.restaurant.owner.pk != auth.user_id:
            return SingleResponse(response=ResponseObjects.get_response(0, "Not authorized to manage this menu"), data=None)

        item.name = input.name
        if input.description is not None:
            item.description = input.description
        item.price = input.price
        item.status = input.status.value
        item.is_popular = input.is_popular
        item.prep_time = input.prep_time
        
        if input.image:
            item.image = input.image
            
        item.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=MenuBuilder.get_menu_item_data(str(item.unique_id)),
        )
