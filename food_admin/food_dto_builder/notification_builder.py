import json
from food_dto.notification_dto import NotificationObject
from food_dto_builder.account_builder import AccountBuilder


class NotificationBuilder:

    @staticmethod
    def get_notification_data(unique_id: str):
        from food_notifications.models import Notification
        notification = Notification.objects.filter(unique_id=unique_id).first()
        if not notification:
            return None
            
        user_profile = None
        if hasattr(notification.user, 'user_profile'):
            user_profile = AccountBuilder.get_user_data(str(notification.user.user_profile.unique_id))
            
        return NotificationObject(
            unique_id=str(notification.unique_id),
            user=user_profile,
            title=notification.title,
            message=notification.message,
            is_read=notification.is_read,
            meta_data=json.dumps(notification.meta_data) if notification.meta_data else None,
            created_at=notification.created_at.isoformat() if notification.created_at else "",
        )
