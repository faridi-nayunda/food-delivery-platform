import strawberry
from django.utils.dateparse import parse_datetime
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.service_dto import ServiceRecordObject, ServiceRecordInput
from care_dto_builder.service_builder import ServiceBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def create_service_record(self, info: Info, input: ServiceRecordInput) -> SingleResponse[ServiceRecordObject]:
        from care_services.models import ServiceRecord
        from care_vehicles.models import Vehicle

        auth = info.context.auth
        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id, owner__pk=auth.user_id, is_deleted=False).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        garage = None
        if input.garage_id:
            from care_garages.models import Garage
            garage = Garage.objects.filter(unique_id=input.garage_id, is_deleted=False).first()

        service_date = parse_datetime(input.service_date) if input.service_date else None
        if not service_date:
            from django.utils import timezone
            service_date = timezone.now()

        record = ServiceRecord.objects.create(
            vehicle=vehicle,
            garage=garage,
            service_name=input.service_name,
            service_name_en=input.service_name_en,
            category=input.category,
            description=input.description,
            cost=input.cost,
            mileage_at_service=input.mileage_at_service,
            service_date=service_date,
            receipt_url=input.receipt_url,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceBuilder.get_service_record_data(str(record.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def update_service_record(self, info: Info, input: ServiceRecordInput) -> SingleResponse[ServiceRecordObject]:
        from care_services.models import ServiceRecord

        auth = info.context.auth
        record = ServiceRecord.objects.filter(
            unique_id=input.unique_id, vehicle__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not record:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.service_name:
            record.service_name = input.service_name
        if input.service_name_en is not None:
            record.service_name_en = input.service_name_en
        if input.category is not None:
            record.category = input.category
        if input.description is not None:
            record.description = input.description
        if input.cost is not None:
            record.cost = input.cost
        if input.mileage_at_service is not None:
            record.mileage_at_service = input.mileage_at_service
        if input.service_date is not None:
            record.service_date = parse_datetime(input.service_date) or record.service_date
        if input.receipt_url is not None:
            record.receipt_url = input.receipt_url

        if input.garage_id is not None:
            from care_garages.models import Garage
            garage = Garage.objects.filter(unique_id=input.garage_id, is_deleted=False).first()
            record.garage = garage

        record.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=ServiceBuilder.get_service_record_data(str(record.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_service_record(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_services.models import ServiceRecord

        auth = info.context.auth
        record = ServiceRecord.objects.filter(
            unique_id=unique_id, vehicle__owner__pk=auth.user_id, is_deleted=False,
        ).first()
        if not record:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        record.is_deleted = True
        record.is_active = False
        record.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
