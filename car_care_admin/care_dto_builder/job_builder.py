from care_dto.job_dto import JobObject, JobUpdateObject


class JobBuilder:

    @staticmethod
    def get_job_data(unique_id: str):
        from care_jobs.models import Job
        job = Job.objects.filter(unique_id=unique_id).select_related(
            'booking', 'garage', 'vehicle', 'mechanic', 'service',
        ).first()
        if not job:
            return None

        updates = [
            JobBuilder.get_job_update_data(str(u.unique_id))
            for u in job.updates.filter(is_deleted=False).order_by('-primary_key')
        ]

        return JobObject(
            unique_id=str(job.unique_id),
            booking_id=str(job.booking.unique_id) if job.booking else None,
            garage_id=str(job.garage.unique_id) if job.garage else None,
            vehicle_id=str(job.vehicle.unique_id) if job.vehicle else None,
            mechanic_id=str(job.mechanic.unique_id) if job.mechanic else None,
            service_id=str(job.service.unique_id) if job.service else None,
            status=job.status,
            description=job.description,
            amount=float(job.amount) if job.amount else None,
            started_at=str(job.started_at) if job.started_at else None,
            completed_at=str(job.completed_at) if job.completed_at else None,
            notes=job.notes,
            is_active=job.is_active,
            created_at=str(job.created_at) if job.created_at else None,
            updates=updates,
        )

    @staticmethod
    def get_job_update_data(unique_id: str):
        from care_jobs.models import JobUpdate
        update = JobUpdate.objects.filter(unique_id=unique_id).select_related('job').first()
        if not update:
            return None

        return JobUpdateObject(
            unique_id=str(update.unique_id),
            job_id=str(update.job.unique_id) if update.job else None,
            status=update.status,
            note=update.note,
            created_at=str(update.created_at) if update.created_at else None,
        )
