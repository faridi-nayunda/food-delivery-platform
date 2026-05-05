from food_dto.menu_dto import MenuItemObject, MenuCategoryObject

class MenuBuilder:

    @staticmethod
    def get_menu_item_data(unique_id: str):
        from food_menus.models import MenuItem
        item = MenuItem.objects.filter(unique_id=unique_id).first()
        if not item:
            return None
            
        return MenuItemObject(
            unique_id=str(item.unique_id),
            category_id=str(item.category.unique_id),
            restaurant_id=str(item.restaurant.unique_id),
            name=item.name,
            description=item.description,
            price=float(item.price),
            image=item.image,
            status=item.status,
            is_popular=item.is_popular,
            prep_time=item.prep_time,
            is_active=item.is_active,
        )

    @staticmethod
    def get_menu_category_data(unique_id: str):
        from food_menus.models import MenuCategory
        category = MenuCategory.objects.filter(unique_id=unique_id).first()
        if not category:
            return None
            
        items = []
        for item in category.items.filter(is_deleted=False).order_by('name'):
            item_data = MenuBuilder.get_menu_item_data(str(item.unique_id))
            if item_data:
                items.append(item_data)
                
        return MenuCategoryObject(
            unique_id=str(category.unique_id),
            restaurant_id=str(category.restaurant.unique_id),
            name=category.name,
            description=category.description,
            sort_order=category.sort_order,
            is_active=category.is_active,
            items=items,
        )
