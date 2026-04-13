from django.contrib.auth.models import User
from django.db import models
from care_mixins.models import BaseModel
from care_dto.enums import VerificationStatus


class VerificationRequest(BaseModel):
    requester  = models.ForeignKey(User, related_name='verification_requests', on_delete=models.CASCADE)
    entity_type = models.CharField(max_length=50)
    entity_id  = models.CharField(max_length=100)
    document_urls = models.TextField(null=True, blank=True)
    status     = models.CharField(choices=VerificationStatus.choices(), max_length=20, default=VerificationStatus.PENDING.value)
    reviewed_by = models.ForeignKey(User, related_name='reviewed_verifications', null=True, blank=True, on_delete=models.SET_NULL)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'verification_requests'
        ordering = ['-primary_key']
        verbose_name = 'Verification Request'
        verbose_name_plural = 'Verification Requests'

    def __str__(self):
        return f'Verification #{self.primary_key} - {self.entity_type} - {self.status}'
