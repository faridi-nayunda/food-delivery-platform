import strawberry
from typing import Optional
from django.db.models import Q
from strawberry.types import Info

from food_dto.shared_dto import ResponseObjects, SingleResponse, ListResponse
from food_dto.notification_dto import NotificationObject, NotificationFilteringInput
from food_dto_builder.notification_builder import NotificationBuilder
from food_utils.base_filter_utils import BaseFilterUtils
from food_utils.paginator import get_paginated_data
from service_auth.decorators import authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @authenticated_required()
    def get_notifications(self, info: Info, filtering: Optional[NotificationFilteringInput] = None) -> ListResponse[NotificationObject]:
        from food_notifications.models import Notification

        auth = info.context.auth
        filters = Q(is_deleted=False, user__pk=auth.user_id)
        
        if filtering:
            if filtering.is_read is not None:
                filters &= Q(is_read=filtering.is_read)
                
            filters &= BaseFilterUtils.get_filters(filtering)

        return get_paginated_data(
            model=Notification,
            filters=filters,
            builder_function=NotificationBuilder.get_notification_data,
            filtering=filtering,
        )

    @strawberry.field
    @authenticated_required()
    def get_unread_notifications_count(self, info: Info) -> int:
        from food_notifications.models import Notification
        auth = info.context.auth
        return Notification.objects.filter(is_deleted=False, user__pk=auth.user_id, is_read=False).count()
