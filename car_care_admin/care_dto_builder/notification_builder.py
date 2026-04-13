import json
from care_dto.notification_dto import NotificationObject


class NotificationBuilder:

    @staticmethod
    def get_notification_data(unique_id: str):
        from care_notifications.models import Notification
        n = Notification.objects.filter(unique_id=unique_id).select_related('user').first()
        if not n:
            return None
        return NotificationObject(
            unique_id=str(n.unique_id),
            user_id=str(n.user_id),
            notification_type=n.notification_type,
            title=n.title,
            message=n.message,
            data=json.dumps(n.data) if n.data else None,
            is_read=n.is_read,
            created_at=str(n.created_at) if n.created_at else None,
        )
