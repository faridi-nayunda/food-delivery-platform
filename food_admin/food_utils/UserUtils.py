import json
from django.utils import timezone

class UserUtils:
    
    @staticmethod
    def get_user_from_token(token: str):
        try:
            from oauth2_provider.models import AccessToken
            access_token = AccessToken.objects.filter(
                token=token, 
                expires__gt=timezone.now()
            ).select_related('user').first()
            
            if access_token and access_token.user:
                return access_token.user, None
            return None, "Invalid or expired token"
        except Exception as e:
            return None, str(e)
