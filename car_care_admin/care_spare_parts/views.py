import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.spare_part_dto import SparePartCategoryObject, SparePartObject, SparePartCategoryInput, SparePartInput
from care_dto_builder.spare_part_builder import SparePartBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def create_category(self, info: Info, input: SparePartCategoryInput) -> SingleResponse[SparePartCategoryObject]:
        from care_spare_parts.models import SparePartCategory

        category = SparePartCategory.objects.create(
            name=input.name,
            name_en=input.name_en,
            description=input.description,
            icon_url=input.icon_url,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SparePartBuilder.get_category_data(str(category.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def create_spare_part(self, info: Info, input: SparePartInput) -> SingleResponse[SparePartObject]:
        from care_spare_parts.models import SparePart, SparePartCategory
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        category = SparePartCategory.objects.filter(unique_id=input.category_id, is_deleted=False).first()
        if not category:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        part = SparePart.objects.create(
            category=category,
            seller=user,
            name=input.name,
            name_en=input.name_en,
            description=input.description,
            price=input.price,
            brand=input.brand,
            compatibility=input.compatibility,
            image_url=input.image_url,
            in_stock=input.in_stock if input.in_stock is not None else True,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SparePartBuilder.get_spare_part_data(str(part.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_spare_part(self, info: Info, input: SparePartInput) -> SingleResponse[SparePartObject]:
        from care_spare_parts.models import SparePart

        auth = info.context.auth
        part = SparePart.objects.filter(
            unique_id=input.unique_id, seller__pk=auth.user_id, is_deleted=False,
        ).first()
        if not part:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            part.name = input.name
        if input.name_en is not None:
            part.name_en = input.name_en
        if input.description is not None:
            part.description = input.description
        if input.price is not None:
            part.price = input.price
        if input.brand is not None:
            part.brand = input.brand
        if input.compatibility is not None:
            part.compatibility = input.compatibility
        if input.image_url is not None:
            part.image_url = input.image_url
        if input.in_stock is not None:
            part.in_stock = input.in_stock

        part.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=SparePartBuilder.get_spare_part_data(str(part.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_spare_part(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_spare_parts.models import SparePart

        auth = info.context.auth
        part = SparePart.objects.filter(
            unique_id=unique_id, seller__pk=auth.user_id, is_deleted=False,
        ).first()
        if not part:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        part.is_deleted = True
        part.is_active = False
        part.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
