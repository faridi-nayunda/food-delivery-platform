from food_dto.account_dto import UserObject
from food_dto_builder.uaa_builder import UAABuilder


class AccountBuilder:

    @staticmethod
    def get_user_data(unique_id: str):
        from food_account.models import UsersProfiles
        profile = UsersProfiles.objects.filter(unique_id=unique_id).first()
        if not profile:
            return None

        # Collect permissions from assigned role
        permissions = []
        assigned = profile.user.assigned_role if hasattr(profile.user, 'assigned_role') else None
        role_data = None
        if assigned:
            role_data = UAABuilder.get_role_data(str(assigned.role.unique_id))
            if role_data and role_data.permissions:
                permissions = [p.code for p in role_data.permissions if p.is_active]

        return UserObject(
            id=str(profile.user.id),
            username=profile.user.username,
            unique_id=str(profile.unique_id),
            first_name=profile.user.first_name,
            last_name=profile.user.last_name,
            email=profile.user.email,
            profile_type=profile.profile_type,
            photo=profile.photo,
            is_active=profile.is_active,
            is_verified=profile.is_verified,
            role=role_data,
            permissions=permissions,
        )
