from django.core.management.base import BaseCommand
from food_utils.permission_seeder import seed_permissions_and_roles
from django.contrib.auth.models import User
from food_account.models import UsersProfiles
from food_uaa.models import UserRoles, UsersAssignedRoles
from food_restaurants.models import Restaurant
from food_menus.models import MenuCategory, MenuItem
from django.conf import settings
from django.utils.text import slugify


class Command(BaseCommand):
    help = 'Seeds initial data including permissions, roles, and a default super admin'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Starting seed process...'))

        # Seed roles & permissions
        seed_permissions_and_roles()
        self.stdout.write(self.style.SUCCESS('Roles and permissions seeded successfully.'))

        # Create default super admin
        super_admin_email = 'admin@fooddash.local'
        super_admin_pass = settings.DEFAULT_SUPER_PASS

        user, created = User.objects.get_or_create(
            username=super_admin_email,
            email=super_admin_email,
            defaults={
                'first_name': 'System',
                'last_name': 'Admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            user.set_password(super_admin_pass)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created default super admin: {super_admin_email}'))
        else:
            self.stdout.write(self.style.NOTICE('Super admin already exists.'))

        profile, _ = UsersProfiles.objects.get_or_create(
            user=user,
            defaults={
                'profile_type': 'SUPER_ADMIN',
                'is_verified': True,
                'is_active': True,
            }
        )

        super_admin_role = UserRoles.objects.filter(name='SUPER_ADMIN').first()
        if super_admin_role:
            UsersAssignedRoles.objects.get_or_create(user=user, role=super_admin_role)

        # Seed sample restaurants
        if not Restaurant.objects.exists():
            self.stdout.write(self.style.NOTICE('Seeding sample restaurants...'))
            admin_user = User.objects.get(email=super_admin_email)
            
            restaurants = [
                {
                    'name': 'Burger King',
                    'category': 'FAST_FOOD',
                    'address': 'Downtown Ave 42',
                    'delivery_fee': 2.50,
                    'min_order': 10.00,
                    'rating': 4.5
                },
                {
                    'name': 'Pasta Palace',
                    'category': 'FINE_DINING',
                    'address': 'Little Italy 7',
                    'delivery_fee': 5.00,
                    'min_order': 20.00,
                    'rating': 4.8
                },
                {
                    'name': 'Sushi Zen',
                    'category': 'SUSHI',
                    'address': 'Main St 101',
                    'delivery_fee': 3.50,
                    'min_order': 15.00,
                    'rating': 4.7
                }
            ]

            for r_data in restaurants:
                r = Restaurant.objects.create(
                    owner=admin_user,
                    name=r_data['name'],
                    slug=slugify(r_data['name']),
                    category=r_data['category'],
                    address=r_data['address'],
                    delivery_fee=r_data['delivery_fee'],
                    min_order=r_data['min_order'],
                    rating=r_data['rating'],
                    status='ACTIVE'
                )

                # Seed categories and items
                cat = MenuCategory.objects.create(
                    restaurant=r,
                    name='Popular Items'
                )

                MenuItem.objects.create(
                    category=cat,
                    restaurant=r,
                    name=f"Signature {r_data['name']} Dish",
                    price=12.99,
                    status='AVAILABLE',
                    is_popular=True
                )

            self.stdout.write(self.style.SUCCESS('Sample restaurants and menus seeded.'))

        self.stdout.write(self.style.SUCCESS('Seed process completed successfully.'))
