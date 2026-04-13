import strawberry
from typing import List
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.garage_dto import (
    GarageObject,
    GarageServiceObject,
    GarageHoursObject,
    GarageBranchObject,
    StaffObject,
    GarageCustomerObject,
    GarageInput,
    GarageServiceInput,
    GarageHoursInput,
    GarageBranchInput,
    StaffInput,
    GarageCustomerInput,
)
from care_dto_builder.garage_builder import GarageBuilder
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Mutation:

    # -- Garage ---------------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_garage(self, info: Info, input: GarageInput) -> SingleResponse[GarageObject]:
        from care_garages.models import Garage
        from django.contrib.auth.models import User

        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        garage = Garage.objects.create(
            owner=user,
            name=input.name,
            description=input.description,
            garage_type=input.garage_type or 'WORKSHOP',
            phone=input.phone,
            email=input.email,
            address=input.address,
            city=input.city,
            region=input.region,
            latitude=input.latitude,
            longitude=input.longitude,
            cover_image_url=input.cover_image_url,
            logo_url=input.logo_url,
            status=input.status or 'PENDING_VERIFICATION',
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_data(str(garage.unique_id), include_details=True),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_garage(self, info: Info, input: GarageInput) -> SingleResponse[GarageObject]:
        from care_garages.models import Garage

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=input.unique_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            garage.name = input.name
        if input.description is not None:
            garage.description = input.description
        if input.garage_type is not None:
            garage.garage_type = input.garage_type
        if input.phone:
            garage.phone = input.phone
        if input.email is not None:
            garage.email = input.email
        if input.address:
            garage.address = input.address
        if input.city:
            garage.city = input.city
        if input.region:
            garage.region = input.region
        if input.latitude is not None:
            garage.latitude = input.latitude
        if input.longitude is not None:
            garage.longitude = input.longitude
        if input.cover_image_url is not None:
            garage.cover_image_url = input.cover_image_url
        if input.logo_url is not None:
            garage.logo_url = input.logo_url
        if input.status is not None:
            garage.status = input.status

        garage.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_data(str(garage.unique_id), include_details=True),
        )

    @strawberry.mutation
    @login_required(['can_manage_garages'])
    def delete_garage(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_garages.models import Garage

        garage = Garage.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        garage.is_deleted = True
        garage.is_active = False
        garage.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    # -- Garage Service -------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_garage_service(self, info: Info, input: GarageServiceInput) -> SingleResponse[GarageServiceObject]:
        from care_garages.models import Garage, GarageService

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=input.garage_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        service = GarageService.objects.create(
            garage=garage,
            name=input.name,
            name_en=input.name_en,
            category=input.category or 'GENERAL',
            description=input.description,
            base_price=input.base_price or 0,
            estimated_minutes=input.estimated_minutes,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_service_data(str(service.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_garage_service(self, info: Info, input: GarageServiceInput) -> SingleResponse[GarageServiceObject]:
        from care_garages.models import GarageService

        auth = info.context.auth
        service = GarageService.objects.filter(
            unique_id=input.unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not service:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            service.name = input.name
        if input.name_en is not None:
            service.name_en = input.name_en
        if input.category is not None:
            service.category = input.category
        if input.description is not None:
            service.description = input.description
        if input.base_price is not None:
            service.base_price = input.base_price
        if input.estimated_minutes is not None:
            service.estimated_minutes = input.estimated_minutes

        service.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_service_data(str(service.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_garage_service(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_garages.models import GarageService

        auth = info.context.auth
        service = GarageService.objects.filter(
            unique_id=unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not service:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        service.is_deleted = True
        service.is_active = False
        service.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    # -- Garage Hours ---------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def set_garage_hours(
        self, info: Info, garage_id: str, hours: List[GarageHoursInput]
    ) -> ListResponse[GarageHoursObject]:
        from care_garages.models import Garage, GarageHours

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=garage_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return ListResponse(response=ResponseObjects.get_response(9), data=None)

        # Remove existing hours and replace
        GarageHours.objects.filter(garage=garage).delete()

        created = []
        for h in hours:
            obj = GarageHours.objects.create(
                garage=garage,
                day_of_week=h.day_of_week,
                open_time=h.open_time,
                close_time=h.close_time,
                is_closed=h.is_closed,
            )
            created.append(obj)

        data = [GarageBuilder.get_garage_hours_data(str(h.unique_id)) for h in created]
        return ListResponse(response=ResponseObjects.get_response(1), data=data)

    # -- Garage Branch --------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_garage_branch(self, info: Info, input: GarageBranchInput) -> SingleResponse[GarageBranchObject]:
        from care_garages.models import Garage, GarageBranch

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=input.garage_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        branch = GarageBranch.objects.create(
            garage=garage,
            name=input.name,
            address=input.address,
            city=input.city,
            region=input.region,
            latitude=input.latitude,
            longitude=input.longitude,
            phone=input.phone,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_branch_data(str(branch.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_garage_branch(self, info: Info, input: GarageBranchInput) -> SingleResponse[GarageBranchObject]:
        from care_garages.models import GarageBranch

        auth = info.context.auth
        branch = GarageBranch.objects.filter(
            unique_id=input.unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not branch:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            branch.name = input.name
        if input.address:
            branch.address = input.address
        if input.city:
            branch.city = input.city
        if input.region:
            branch.region = input.region
        if input.latitude is not None:
            branch.latitude = input.latitude
        if input.longitude is not None:
            branch.longitude = input.longitude
        if input.phone is not None:
            branch.phone = input.phone

        branch.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_branch_data(str(branch.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_garage_branch(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_garages.models import GarageBranch

        auth = info.context.auth
        branch = GarageBranch.objects.filter(
            unique_id=unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not branch:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        branch.is_deleted = True
        branch.is_active = False
        branch.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    # -- Staff ----------------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_staff(self, info: Info, input: StaffInput) -> SingleResponse[StaffObject]:
        from care_garages.models import Garage, Staff

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=input.garage_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        staff = Staff.objects.create(
            garage=garage,
            name=input.name,
            phone=input.phone,
            role=input.role,
            specialties=input.specialties,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_staff_data(str(staff.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_staff(self, info: Info, input: StaffInput) -> SingleResponse[StaffObject]:
        from care_garages.models import Staff

        auth = info.context.auth
        staff = Staff.objects.filter(
            unique_id=input.unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not staff:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            staff.name = input.name
        if input.phone is not None:
            staff.phone = input.phone
        if input.role is not None:
            staff.role = input.role
        if input.specialties is not None:
            staff.specialties = input.specialties

        staff.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_staff_data(str(staff.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_staff(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_garages.models import Staff

        auth = info.context.auth
        staff = Staff.objects.filter(
            unique_id=unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not staff:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        staff.is_deleted = True
        staff.is_active = False
        staff.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    # -- Garage Customer ------------------------------------------------------

    @strawberry.mutation
    @authenticated_required()
    def create_garage_customer(self, info: Info, input: GarageCustomerInput) -> SingleResponse[GarageCustomerObject]:
        from care_garages.models import Garage, GarageCustomer

        auth = info.context.auth
        garage = Garage.objects.filter(unique_id=input.garage_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        customer = GarageCustomer.objects.create(
            garage=garage,
            name=input.name,
            phone=input.phone,
            notes=input.notes,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_customer_data(str(customer.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_garage_customer(self, info: Info, input: GarageCustomerInput) -> SingleResponse[GarageCustomerObject]:
        from care_garages.models import GarageCustomer

        auth = info.context.auth
        customer = GarageCustomer.objects.filter(
            unique_id=input.unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not customer:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            customer.name = input.name
        if input.phone:
            customer.phone = input.phone
        if input.notes is not None:
            customer.notes = input.notes

        customer.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=GarageBuilder.get_garage_customer_data(str(customer.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_garage_customer(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_garages.models import GarageCustomer

        auth = info.context.auth
        customer = GarageCustomer.objects.filter(
            unique_id=unique_id, garage__owner__pk=auth.user_id, is_deleted=False
        ).first()
        if not customer:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        customer.is_deleted = True
        customer.is_active = False
        customer.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
