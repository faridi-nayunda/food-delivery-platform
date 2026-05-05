permission_groups = [
    {
        'permission_group_name': 'User Management',
        'permission_group_description': 'Permissions related to user management operations',
        'permissions': [
            {'name': 'Can View Users',   'code': 'can_view_users'},
            {'name': 'Can Manage Users', 'code': 'can_manage_users'},
        ],
    },
    {
        'permission_group_name': 'UAA Management',
        'permission_group_description': 'Permissions related to roles and permissions management',
        'permissions': [
            {'name': 'Can View Roles',   'code': 'can_view_roles'},
            {'name': 'Can Manage Roles', 'code': 'can_manage_roles'},
        ],
    },
    {
        'permission_group_name': 'Restaurant Management',
        'permission_group_description': 'Permissions related to restaurant management',
        'permissions': [
            {'name': 'Can View Restaurants',   'code': 'can_view_restaurants'},
            {'name': 'Can Manage Restaurants', 'code': 'can_manage_restaurants'},
        ],
    },
    {
        'permission_group_name': 'Menu Management',
        'permission_group_description': 'Permissions related to menu management',
        'permissions': [
            {'name': 'Can View Menus',   'code': 'can_view_menus'},
            {'name': 'Can Manage Menus', 'code': 'can_manage_menus'},
        ],
    },
    {
        'permission_group_name': 'Order Management',
        'permission_group_description': 'Permissions related to order management',
        'permissions': [
            {'name': 'Can View Orders',   'code': 'can_view_orders'},
            {'name': 'Can Manage Orders', 'code': 'can_manage_orders'},
        ],
    },
    {
        'permission_group_name': 'Courier Management',
        'permission_group_description': 'Permissions related to courier management',
        'permissions': [
            {'name': 'Can View Couriers',   'code': 'can_view_couriers'},
            {'name': 'Can Manage Couriers', 'code': 'can_manage_couriers'},
        ],
    },
    {
        'permission_group_name': 'Payment Management',
        'permission_group_description': 'Permissions related to payment management',
        'permissions': [
            {'name': 'Can View Payments',   'code': 'can_view_payments'},
            {'name': 'Can Manage Payments', 'code': 'can_manage_payments'},
        ],
    },
    {
        'permission_group_name': 'Reports & Analytics',
        'permission_group_description': 'Permissions related to analytics and reports',
        'permissions': [
            {'name': 'Can View Reports', 'code': 'can_view_reports'},
        ],
    },
    {
        'permission_group_name': 'Settings',
        'permission_group_description': 'Permissions related to platform settings',
        'permissions': [
            {'name': 'Can View Settings',   'code': 'can_view_settings'},
            {'name': 'Can Manage Settings', 'code': 'can_manage_settings'},
        ],
    },
]

_all_permissions = [
    p['code']
    for group in permission_groups
    for p in group['permissions']
]

_merchant_permissions = [
    'can_view_restaurants', 'can_manage_restaurants',
    'can_view_menus', 'can_manage_menus',
    'can_view_orders', 'can_manage_orders',
    'can_view_reports',
]

_courier_permissions = [
    'can_view_orders',
]

user_roles = [
    {
        'role_name': 'SUPER_ADMIN',
        'role_is_super_admin': True,
        'role_is_system_default': False,
        'permissions': _all_permissions,
    },
    {
        'role_name': 'CUSTOMER',
        'role_is_super_admin': False,
        'role_is_system_default': True,
        'permissions': [],
    },
    {
        'role_name': 'MERCHANT',
        'role_is_super_admin': False,
        'role_is_system_default': False,
        'permissions': _merchant_permissions,
    },
    {
        'role_name': 'COURIER',
        'role_is_super_admin': False,
        'role_is_system_default': False,
        'permissions': _courier_permissions,
    },
]
