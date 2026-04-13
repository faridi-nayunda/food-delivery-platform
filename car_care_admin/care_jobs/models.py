from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import JobStatus


class Job(BaseModel):
    booking    = models.ForeignKey('care_bookings.Booking', related_name='jobs', null=True, blank=True, on_delete=models.SET_NULL)
    garage     = models.ForeignKey('care_garages.Garage', related_name='jobs', on_delete=models.CASCADE)
    vehicle    = models.ForeignKey('care_vehicles.Vehicle', related_name='jobs', on_delete=models.CASCADE)
    mechanic   = models.ForeignKey('care_garages.Staff', related_name='jobs', null=True, blank=True, on_delete=models.SET_NULL)
    service    = models.ForeignKey('care_garages.GarageService', related_name='jobs', null=True, blank=True, on_delete=models.SET_NULL)
    status     = models.CharField(choices=JobStatus.choices(), max_length=20, default=JobStatus.SCHEDULED.value)
    description = models.TextField(null=True, blank=True)
    amount     = models.FloatField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    notes      = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'jobs'
        ordering = ['-primary_key']
        verbose_name = 'Job'
        verbose_name_plural = 'Jobs'

    def __str__(self):
        return f'Job #{self.primary_key} - {self.status}'


class JobUpdate(BaseModel):
    job    = models.ForeignKey(Job, related_name='updates', on_delete=models.CASCADE)
    status = models.CharField(choices=JobStatus.choices(), max_length=20)
    note   = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'job_updates'
        ordering = ['-primary_key']
        verbose_name = 'Job Update'
        verbose_name_plural = 'Job Updates'

    def __str__(self):
        return f'Update for Job #{self.job.primary_key}'
