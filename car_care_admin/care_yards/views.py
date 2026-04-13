import strawberry
from django.utils import timezone
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.yard_dto import (
    YardObject, YardInput,
    YardVehicleObject, YardVehicleInput,
    BuyerInquiryObject, BuyerInquiryInput,
    SaleObject, SaleInput,
)
from care_dto_builder.yard_builder import YardBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    # -- Yard CRUD ----------------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_yard(self, info: Info, input: YardInput) -> SingleResponse[YardObject]:
        from care_yards.models import Yard
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        yard = Yard.objects.create(
            owner=user,
            name=input.name,
            description=input.description,
            address=input.address,
            city=input.city,
            region=input.region,
            latitude=input.latitude,
            longitude=input.longitude,
            phone=input.phone,
            email=input.email,
            logo_url=input.logo_url,
            cover_image_url=input.cover_image_url,
            status=input.status or 'PENDING_VERIFICATION',
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_yard_data(str(yard.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_yard(self, info: Info, input: YardInput) -> SingleResponse[YardObject]:
        from care_yards.models import Yard

        auth = info.context.auth
        yard = Yard.objects.filter(unique_id=input.unique_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            yard.name = input.name
        if input.description is not None:
            yard.description = input.description
        if input.address:
            yard.address = input.address
        if input.city:
            yard.city = input.city
        if input.region:
            yard.region = input.region
        if input.latitude is not None:
            yard.latitude = input.latitude
        if input.longitude is not None:
            yard.longitude = input.longitude
        if input.phone:
            yard.phone = input.phone
        if input.email is not None:
            yard.email = input.email
        if input.logo_url is not None:
            yard.logo_url = input.logo_url
        if input.cover_image_url is not None:
            yard.cover_image_url = input.cover_image_url
        if input.status is not None:
            yard.status = input.status

        yard.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_yard_data(str(yard.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_yards'])
    def delete_yard(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_yards.models import Yard

        yard = Yard.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        yard.is_deleted = True
        yard.is_active = False
        yard.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    # -- Yard Vehicle CRUD --------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_yard_vehicle(self, info: Info, input: YardVehicleInput) -> SingleResponse[YardVehicleObject]:
        from care_yards.models import Yard, YardVehicle

        auth = info.context.auth
        yard = Yard.objects.filter(unique_id=input.yard_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = YardVehicle.objects.create(
            yard=yard,
            make=input.make,
            model=input.model,
            year=input.year,
            plate_number=input.plate_number,
            price=input.price,
            mileage=input.mileage,
            fuel_type=input.fuel_type,
            transmission=input.transmission,
            color=input.color,
            engine_size=input.engine_size,
            description=input.description,
            status=input.status or 'AVAILABLE',
            image_urls=input.image_urls,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_yard_vehicle_data(str(vehicle.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_yard_vehicle(self, info: Info, input: YardVehicleInput) -> SingleResponse[YardVehicleObject]:
        from care_yards.models import YardVehicle

        auth = info.context.auth
        vehicle = YardVehicle.objects.filter(
            unique_id=input.unique_id, yard__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.make:
            vehicle.make = input.make
        if input.model:
            vehicle.model = input.model
        if input.year:
            vehicle.year = input.year
        if input.plate_number is not None:
            vehicle.plate_number = input.plate_number
        if input.price is not None:
            vehicle.price = input.price
        if input.mileage is not None:
            vehicle.mileage = input.mileage
        if input.fuel_type is not None:
            vehicle.fuel_type = input.fuel_type
        if input.transmission is not None:
            vehicle.transmission = input.transmission
        if input.color is not None:
            vehicle.color = input.color
        if input.engine_size is not None:
            vehicle.engine_size = input.engine_size
        if input.description is not None:
            vehicle.description = input.description
        if input.status is not None:
            vehicle.status = input.status
        if input.image_urls is not None:
            vehicle.image_urls = input.image_urls

        vehicle.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_yard_vehicle_data(str(vehicle.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_yard_vehicle(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_yards.models import YardVehicle

        auth = info.context.auth
        vehicle = YardVehicle.objects.filter(
            unique_id=unique_id, yard__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle.is_deleted = True
        vehicle.is_active = False
        vehicle.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @authenticated_required()
    def update_yard_vehicle_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[YardVehicleObject]:
        from care_yards.models import YardVehicle

        auth = info.context.auth
        vehicle = YardVehicle.objects.filter(
            unique_id=unique_id, yard__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle.status = status
        vehicle.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_yard_vehicle_data(str(vehicle.unique_id)),
        )

    # -- Buyer Inquiry ------------------------------------------------------------

    @strawberry.mutation
    def create_buyer_inquiry(self, info: Info, input: BuyerInquiryInput) -> SingleResponse[BuyerInquiryObject]:
        from care_yards.models import Yard, YardVehicle, BuyerInquiry

        yard = Yard.objects.filter(unique_id=input.yard_id, is_deleted=False).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        yard_vehicle = None
        if input.yard_vehicle_id:
            yard_vehicle = YardVehicle.objects.filter(unique_id=input.yard_vehicle_id, is_deleted=False).first()

        inquiry = BuyerInquiry.objects.create(
            yard=yard,
            yard_vehicle=yard_vehicle,
            buyer_name=input.buyer_name,
            buyer_phone=input.buyer_phone,
            message=input.message,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_buyer_inquiry_data(str(inquiry.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def respond_to_inquiry(self, info: Info, unique_id: str, response: str) -> SingleResponse[BuyerInquiryObject]:
        from care_yards.models import BuyerInquiry

        auth = info.context.auth
        inquiry = BuyerInquiry.objects.filter(
            unique_id=unique_id, yard__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not inquiry:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        inquiry.response = response
        inquiry.responded_at = timezone.now()
        inquiry.status = 'CONTACTED'
        inquiry.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_buyer_inquiry_data(str(inquiry.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_inquiry_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[BuyerInquiryObject]:
        from care_yards.models import BuyerInquiry

        auth = info.context.auth
        inquiry = BuyerInquiry.objects.filter(
            unique_id=unique_id, yard__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not inquiry:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        inquiry.status = status
        inquiry.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_buyer_inquiry_data(str(inquiry.unique_id)),
        )

    # -- Sale ---------------------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def record_sale(self, info: Info, input: SaleInput) -> SingleResponse[SaleObject]:
        from care_yards.models import Yard, YardVehicle, Sale
        from django.utils.dateparse import parse_datetime

        auth = info.context.auth
        yard = Yard.objects.filter(unique_id=input.yard_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        yard_vehicle = YardVehicle.objects.filter(unique_id=input.yard_vehicle_id, yard=yard, is_deleted=False).first()
        if not yard_vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        sale_date = parse_datetime(input.sale_date) if input.sale_date else timezone.now()

        sale = Sale.objects.create(
            yard=yard,
            yard_vehicle=yard_vehicle,
            buyer_name=input.buyer_name,
            buyer_phone=input.buyer_phone,
            sale_price=input.sale_price,
            sale_date=sale_date,
            notes=input.notes,
        )

        # Mark vehicle as sold
        yard_vehicle.status = 'SOLD'
        yard_vehicle.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=YardBuilder.get_sale_data(str(sale.unique_id)),
        )
