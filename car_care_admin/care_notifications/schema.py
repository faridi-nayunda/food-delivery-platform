import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from care_dto.notification_dto import NotificationObject, NotificationFilteringInput
from care_dto_builder.notification_builder import NotificationBuilder
from care_utils.base_filter_utils import BaseFilterUtils
from care_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def my_notifications(self, info: Info, filtering: Optional[NotificationFilteringInput] = None) -> ListResponse[NotificationObject]:
        from care_notifications.models import Notification

        auth = info.context.auth
        filters = Q(is_deleted=False, user__pk=auth.user_id)

        if filtering:
            if filtering.notification_type:
                filters &= Q(notification_type=filtering.notification_type.value)
            if filtering.is_read is not None:
                filters &= Q(is_read=filtering.is_read)
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Notification,
            filters=filters,
            builder_function=NotificationBuilder.get_notification_data,
            filtering=filtering,
            lookup='unique_id',
            include_related=True,
            search_depth=1,
        )

    @strawberry.field
    @authenticated_required()
    def unread_count(self, info: Info) -> int:
        from care_notifications.models import Notification

        auth = info.context.auth
        return Notification.objects.filter(
            user__pk=auth.user_id,
            is_deleted=False,
            is_read=False,
        ).count()
