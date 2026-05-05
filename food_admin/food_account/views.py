import json
import strawberry
from strawberry.types import Info

from django.contrib.auth.models import User

from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.account_dto import UserObject, UserInput, ChangePasswordInput, ForgotPasswordInput, ResetPasswordInput
from food_dto_builder.account_builder import AccountBuilder
from service_auth.decorators import login_required, authenticated_required
from food_utils.UserUtils import UserUtils
from django.contrib.auth import authenticate
from oauth2_provider.models import AccessToken, RefreshToken, Application
from django.utils import timezone
from oauthlib.common import generate_token
from datetime import timedelta
from food_dto.account_dto import TokenAuthResponse


@strawberry.type
class Mutation:

    @strawberry.mutation
    def token_auth(self, info: Info, username: str, password: str) -> TokenAuthResponse:
        user = authenticate(username=username, password=password)
        if not user:
            return TokenAuthResponse(success=False, errors=['Invalid credentials'])

        if not user.is_active:
            return TokenAuthResponse(success=False, errors=['Account is deactivated'])

        # Get or create OAuth2 application
        app = Application.objects.filter(name='FoodDash').first()
        if not app:
            app = Application.objects.create(
                name='FoodDash',
                client_type=Application.CLIENT_CONFIDENTIAL,
                authorization_grant_type=Application.GRANT_PASSWORD,
                user=user
            )

        # Generate tokens
        expires = timezone.now() + timedelta(seconds=3600)
        access_token = AccessToken.objects.create(
            user=user,
            application=app,
            token=generate_token(),
            expires=expires,
            scope='read write'
        )

        refresh_token = RefreshToken.objects.create(
            user=user,
            application=app,
            token=generate_token(),
            access_token=access_token
        )

        from food_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(user=user).first()

        return TokenAuthResponse(
            success=True,
            token=access_token.token,
            refresh_token=refresh_token.token,
            user=AccountBuilder.get_user_data(str(profile.unique_id)) if profile else None
        )

    @strawberry.mutation
    def create_user(self, info: Info, input: UserInput) -> SingleResponse[UserObject]:
        if User.objects.filter(email=input.email).exists():
            return SingleResponse(response=ResponseObjects.get_response(10), data=None)

        from food_uaa.models import UserRoles, UsersAssignedRoles
        from food_account.models import UsersProfiles

        # Create normal users only. Admins must be created via management commands or other admins
        profile_type = input.profile_type or 'CUSTOMER'
        
        # Try to find default role for the given profile type
        default_role = UserRoles.objects.filter(name=profile_type, is_active=True).first()
        if not default_role:
            default_role = UserRoles.objects.filter(is_system_default=True, is_active=True).first()

        user = User.objects.create_user(
            username=input.email,
            email=input.email,
            first_name=input.first_name,
            last_name=input.last_name,
            is_active=True,
        )
        user.set_password(input.password)
        user.save()

        profile, _ = UsersProfiles.objects.update_or_create(
            user=user,
            defaults={
                'profile_type': profile_type,
                'photo': input.photo or '/profiles/default.png',
                'is_active': True,
            },
        )

        if default_role:
            UsersAssignedRoles.objects.create(user=user, role=default_role)

        return SingleResponse(
            response=ResponseObjects.get_response(7),
            data=AccountBuilder.get_user_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def update_user(self, info: Info, input: UserInput) -> SingleResponse[UserObject]:
        from food_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(unique_id=input.unique_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        user = profile.user
        user.first_name = input.first_name
        user.last_name  = input.last_name
        if input.email and input.email != user.email:
            if User.objects.filter(email=input.email).exclude(pk=user.pk).exists():
                return SingleResponse(response=ResponseObjects.get_response(10), data=None)
            user.email    = input.email
            user.username = input.email
        user.save()

        if input.profile_type:
            profile.profile_type = input.profile_type
        if input.photo:
            profile.photo = input.photo
        profile.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=AccountBuilder.get_user_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def activate_deactivate_user(self, info: Info, unique_id: str) -> SingleResponse[UserObject]:
        from food_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(unique_id=unique_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        profile.user.is_active = not profile.user.is_active
        profile.user.save()
        profile.is_active = profile.user.is_active
        profile.save()
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=AccountBuilder.get_user_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def delete_user(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from food_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(unique_id=unique_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        profile.is_deleted = True
        profile.is_active  = False
        profile.user.is_active = False
        profile.user.save()
        profile.save()
        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    @authenticated_required()
    def change_password(self, info: Info, input: ChangePasswordInput) -> SingleResponse[None]:
        auth = info.context.auth
        user = User.objects.filter(pk=auth.user_id).first()
        if not user or not user.check_password(input.old_password):
            return SingleResponse(response=ResponseObjects.get_response(2, 'Old password is incorrect.'), data=None)
        user.set_password(input.new_password)
        user.save()
        return SingleResponse(response=ResponseObjects.get_response(11), data=None)

    @strawberry.mutation
    @authenticated_required()
    def update_profile(self, info: Info, input: UserInput) -> SingleResponse[UserObject]:
        from food_account.models import UsersProfiles
        auth = info.context.auth
        profile = UsersProfiles.objects.filter(user__pk=auth.user_id).first()
        if not profile:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        user = profile.user
        if input.first_name:
            user.first_name = input.first_name
        if input.last_name:
            user.last_name = input.last_name
        user.save()
        if input.photo:
            profile.photo = input.photo
        profile.save()
        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=AccountBuilder.get_user_data(str(profile.unique_id)),
        )

    @strawberry.mutation
    def forgot_password(self, info: Info, input: ForgotPasswordInput) -> SingleResponse[None]:
        from food_account.models import PasswordResetToken
        user = User.objects.filter(email=input.email, is_active=True).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(1), data=None)
        token = PasswordResetToken.objects.create(user=user)
        return SingleResponse(response=ResponseObjects.get_response(12), data=None)

    @strawberry.mutation
    def reset_password(self, info: Info, input: ResetPasswordInput) -> SingleResponse[None]:
        from food_account.models import PasswordResetToken
        from django.utils import timezone
        from datetime import timedelta
        reset = PasswordResetToken.objects.filter(
            token=input.token, is_used=False
        ).select_related('user').first()
        if not reset:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)
        if (timezone.now() - reset.created_at) > timedelta(hours=1):
            return SingleResponse(response=ResponseObjects.get_response(2, 'Reset token has expired.'), data=None)
        reset.user.set_password(input.new_password)
        reset.user.save()
        reset.is_used = True
        reset.save()
        return SingleResponse(response=ResponseObjects.get_response(11), data=None)
