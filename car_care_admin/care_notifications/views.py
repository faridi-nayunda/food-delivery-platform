import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.notification_dto import NotificationObject
from care_dto_builder.notification_builder import NotificationBuilder
from service_auth.decorators import authenticated_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @authenticated_required()
    def mark_all_read(self, info: Info) -> SingleResponse[None]:
        from care_notifications.models import Notification

        auth = info.context.auth
        Notification.objects.filter(
            user__pk=auth.user_id,
            is_deleted=False,
            is_read=False,
        ).update(is_read=True)

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @authenticated_required()
    def mark_read(self, info: Info, unique_id: str) -> SingleResponse[NotificationObject]:
        from care_notifications.models import Notification

        auth = info.context.auth
        notification = Notification.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not notification:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        notification.is_read = True
        notification.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=NotificationBuilder.get_notification_data(str(notification.unique_id)),
        )

    @strawberry.mutation
    @authenticated_required()
    def delete_notification(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_notifications.models import Notification

        auth = info.context.auth
        notification = Notification.objects.filter(
            unique_id=unique_id, user__pk=auth.user_id, is_deleted=False,
        ).first()
        if not notification:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        notification.is_deleted = True
        notification.is_active = False
        notification.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
