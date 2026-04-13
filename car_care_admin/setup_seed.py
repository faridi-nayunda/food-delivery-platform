#!/usr/bin/env python
"""One-time setup script: superuser + OAuth2 app."""
import os, sys, django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "care_backend.settings")
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.contrib.auth.models import User
from care_account.models import UsersProfiles
from care_uaa.models import UserRoles, UsersAssignedRoles
from oauth2_provider.models import Application

# 1. Create superuser
if not User.objects.filter(username="admin@carcare.co.tz").exists():
    user = User.objects.create_superuser(
        username="admin@carcare.co.tz",
        email="admin@carcare.co.tz",
        password="admin123",
        first_name="Super",
        last_name="Admin",
    )
    print(f"Created superuser: {user.username}")
else:
    user = User.objects.get(username="admin@carcare.co.tz")
    print(f"Superuser already exists: {user.username}")

# 2. Create profile
profile, created = UsersProfiles.objects.get_or_create(
    user=user,
    defaults={"profile_type": "SUPER_ADMIN", "is_verified": True},
)
print(f"Profile {'created' if created else 'exists'}: {profile.unique_id}")

# 3. Assign SUPER_ADMIN role
role = UserRoles.objects.filter(name="SUPER_ADMIN").first()
if role:
    _, created = UsersAssignedRoles.objects.get_or_create(user=user, role=role)
    print(f"Role {'assigned' if created else 'already assigned'}: {role.name}")
else:
    print("SUPER_ADMIN role not found")

# 4. Create OAuth2 Application
if not Application.objects.filter(client_id="care_client_id").exists():
    app = Application.objects.create(
        name="Car Care Admin Frontend",
        client_id="care_client_id",
        client_secret="care_client_secret",
        client_type=Application.CLIENT_CONFIDENTIAL,
        authorization_grant_type=Application.GRANT_PASSWORD,
        skip_authorization=True,
    )
    print(f"Created OAuth2 app: {app.name} (client_id={app.client_id})")
else:
    print("OAuth2 app already exists")

print("\nSetup complete! Login with: admin@carcare.co.tz / admin123")
