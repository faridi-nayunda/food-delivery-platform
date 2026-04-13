import strawberry
from strawberry.types import Info
from django.utils import timezone

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.job_dto import JobObject, JobInput, JobUpdateInput, JobUpdateObject
from care_dto_builder.job_builder import JobBuilder
from service_auth.decorators import login_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_jobs'])
    def create_job(self, info: Info, input: JobInput) -> SingleResponse[JobObject]:
        from care_jobs.models import Job
        from care_garages.models import Garage, GarageService, Staff
        from care_vehicles.models import Vehicle

        garage = Garage.objects.filter(unique_id=input.garage_id).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        vehicle = Vehicle.objects.filter(unique_id=input.vehicle_id).first()
        if not vehicle:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        booking = None
        if input.booking_id:
            from care_bookings.models import Booking
            booking = Booking.objects.filter(unique_id=input.booking_id).first()

        mechanic = None
        if input.mechanic_id:
            mechanic = Staff.objects.filter(unique_id=input.mechanic_id).first()

        service = None
        if input.service_id:
            service = GarageService.objects.filter(unique_id=input.service_id).first()

        job = Job.objects.create(
            booking=booking,
            garage=garage,
            vehicle=vehicle,
            mechanic=mechanic,
            service=service,
            description=input.description,
            amount=input.amount,
            notes=input.notes,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=JobBuilder.get_job_data(str(job.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_jobs'])
    def update_job(self, info: Info, input: JobInput) -> SingleResponse[JobObject]:
        from care_jobs.models import Job

        job = Job.objects.filter(unique_id=input.unique_id).first()
        if not job:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.description is not None:
            job.description = input.description
        if input.amount is not None:
            job.amount = input.amount
        if input.notes is not None:
            job.notes = input.notes

        if input.mechanic_id:
            from care_garages.models import Staff
            mechanic = Staff.objects.filter(unique_id=input.mechanic_id).first()
            if mechanic:
                job.mechanic = mechanic

        if input.service_id:
            from care_garages.models import GarageService
            service = GarageService.objects.filter(unique_id=input.service_id).first()
            if service:
                job.service = service

        job.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=JobBuilder.get_job_data(str(job.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_jobs'])
    def update_job_status(self, info: Info, unique_id: str, status: str) -> SingleResponse[JobObject]:
        from care_jobs.models import Job

        job = Job.objects.filter(unique_id=unique_id).first()
        if not job:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        job.status = status

        if status == 'IN_PROGRESS' and not job.started_at:
            job.started_at = timezone.now()
        elif status == 'COMPLETED':
            job.completed_at = timezone.now()

        job.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=JobBuilder.get_job_data(str(job.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_jobs'])
    def add_job_update(self, info: Info, input: JobUpdateInput) -> SingleResponse[JobObject]:
        from care_jobs.models import Job, JobUpdate

        job = Job.objects.filter(unique_id=input.job_id).first()
        if not job:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        status = input.status if input.status else job.status

        JobUpdate.objects.create(
            job=job,
            status=status,
            note=input.note,
        )

        if input.status:
            job.status = input.status
            if input.status == 'IN_PROGRESS' and not job.started_at:
                job.started_at = timezone.now()
            elif input.status == 'COMPLETED':
                job.completed_at = timezone.now()
            job.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=JobBuilder.get_job_data(str(job.unique_id)),
        )
