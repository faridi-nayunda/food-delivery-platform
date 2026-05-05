import uuid
from django.db import models


class BaseModel(models.Model):
    primary_key = models.AutoField(primary_key=True)
    unique_id   = models.UUIDField(editable=False, default=uuid.uuid4, unique=True)
    created_at  = models.DateTimeField(auto_now_add=True, null=True)
    updated_at  = models.DateTimeField(auto_now=True, null=True)
    is_active   = models.BooleanField(default=True)
    is_deleted  = models.BooleanField(default=False)

    class Meta:
        abstract = True
