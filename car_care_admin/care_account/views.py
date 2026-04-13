import json
import strawberry
from strawberry.types import Info

from django.contrib.auth.models import User
from oauth2_provider.views import TokenView

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.account_dto import UserObject, UserInput, ChangePasswordInput, ForgotPasswordInput, ResetPasswordInput
from care_dto_builder.account_builder import AccountBuilder
from service_auth.decorators import login_required, authenticated_required
from care_utils.UserUtils import UserUtils


# -- /oauth2/access_token  (email-based login) --------------------------------

class CustomAccessTokenView(TokenView):
    """
    Wraps django-oauth-toolkit TokenView.
    The EmailBackend handles translating email -> Django user.
    """

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)

        if response.status_code == 200:
            try:
                data   = json.loads(response.content)
                token  = data.get('access_token')
                user, _ = UserUtils.get_user_from_token(token)
                if user and not user.is_active:
                    response.status_code = 403
                    response.content = json.dumps({
                        'error': 'account_inactive',
                        'error_description': 'Your account is deactivated.',
                    })
            except Exception:
                pass

        return response


# -- GraphQL Mutations ---------------------------------------------------------

@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_users'])
    def create_user(self, info: Info, input: UserInput) -> SingleResponse[UserObject]:
        if User.objects.filter(email=input.email).exists():
            return SingleResponse(response=ResponseObjects.get_response(10), data=None)

        from care_uaa.models import UserRoles, UsersAssignedRoles
        from care_account.models import UsersProfiles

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
                'profile_type': input.profile_type or 'CAR_OWNER',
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
        from care_account.models import UsersProfiles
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
        from care_account.models import UsersProfiles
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
        from care_account.models import UsersProfiles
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
        from care_account.models import UsersProfiles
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
        from care_account.models import PasswordResetToken
        user = User.objects.filter(email=input.email, is_active=True).first()
        if not user:
            return SingleResponse(response=ResponseObjects.get_response(1), data=None)
        token = PasswordResetToken.objects.create(user=user)
        return SingleResponse(response=ResponseObjects.get_response(1), data=None)

    @strawberry.mutation
    def reset_password(self, info: Info, input: ResetPasswordInput) -> SingleResponse[None]:
        from care_account.models import PasswordResetToken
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
