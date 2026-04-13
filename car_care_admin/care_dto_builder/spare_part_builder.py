from care_dto.spare_part_dto import SparePartCategoryObject, SparePartObject


class SparePartBuilder:

    @staticmethod
    def get_category_data(unique_id: str):
        from care_spare_parts.models import SparePartCategory
        c = SparePartCategory.objects.filter(unique_id=unique_id).first()
        if not c:
            return None
        return SparePartCategoryObject(
            unique_id=str(c.unique_id),
            name=c.name,
            name_en=c.name_en,
            description=c.description,
            icon_url=c.icon_url,
            created_at=str(c.created_at) if c.created_at else None,
        )

    @staticmethod
    def get_spare_part_data(unique_id: str):
        from care_spare_parts.models import SparePart
        p = SparePart.objects.filter(unique_id=unique_id).select_related(
            'category', 'seller',
        ).first()
        if not p:
            return None
        return SparePartObject(
            unique_id=str(p.unique_id),
            category_id=str(p.category.unique_id) if p.category else None,
            seller_id=str(p.seller_id) if p.seller else None,
            name=p.name,
            name_en=p.name_en,
            description=p.description,
            price=p.price,
            brand=p.brand,
            compatibility=p.compatibility,
            image_url=p.image_url,
            in_stock=p.in_stock,
            is_active=p.is_active,
            created_at=str(p.created_at) if p.created_at else None,
        )
