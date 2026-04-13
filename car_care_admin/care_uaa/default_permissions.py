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
        'permission_group_name': 'Garage Management',
        'permission_group_description': 'Permissions related to garage management',
        'permissions': [
            {'name': 'Can View Garages',   'code': 'can_view_garages'},
            {'name': 'Can Manage Garages', 'code': 'can_manage_garages'},
        ],
    },
    {
        'permission_group_name': 'Yard Management',
        'permission_group_description': 'Permissions related to yard management',
        'permissions': [
            {'name': 'Can View Yards',   'code': 'can_view_yards'},
            {'name': 'Can Manage Yards', 'code': 'can_manage_yards'},
        ],
    },
    {
        'permission_group_name': 'Mechanic Management',
        'permission_group_description': 'Permissions related to mechanic management',
        'permissions': [
            {'name': 'Can View Mechanics',   'code': 'can_view_mechanics'},
            {'name': 'Can Manage Mechanics', 'code': 'can_manage_mechanics'},
        ],
    },
    {
        'permission_group_name': 'Vehicle Management',
        'permission_group_description': 'Permissions related to vehicle management',
        'permissions': [
            {'name': 'Can View Vehicles',   'code': 'can_view_vehicles'},
            {'name': 'Can Manage Vehicles', 'code': 'can_manage_vehicles'},
        ],
    },
    {
        'permission_group_name': 'Booking Management',
        'permission_group_description': 'Permissions related to booking management',
        'permissions': [
            {'name': 'Can View Bookings',   'code': 'can_view_bookings'},
            {'name': 'Can Manage Bookings', 'code': 'can_manage_bookings'},
        ],
    },
    {
        'permission_group_name': 'Service Management',
        'permission_group_description': 'Permissions related to service management',
        'permissions': [
            {'name': 'Can View Services',   'code': 'can_view_services'},
            {'name': 'Can Manage Services', 'code': 'can_manage_services'},
        ],
    },
    {
        'permission_group_name': 'Verification Management',
        'permission_group_description': 'Permissions related to verification management',
        'permissions': [
            {'name': 'Can View Verifications',   'code': 'can_view_verifications'},
            {'name': 'Can Manage Verifications', 'code': 'can_manage_verifications'},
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

user_roles = [
    {
        'role_name': 'SUPER_ADMIN',
        'role_is_super_admin': True,
        'role_is_system_default': False,
        'permissions': _all_permissions,
    },
]
