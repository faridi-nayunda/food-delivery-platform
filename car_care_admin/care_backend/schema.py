import strawberry

module_classes = [
    ('care_account',          'Query', 'Mutation'),
    ('care_uaa',              'Query', 'Mutation'),
    ('care_vehicles',         'Query', 'Mutation'),
    ('care_garages',          'Query', 'Mutation'),
    ('care_bookings',         'Query', 'Mutation'),
    ('care_jobs',             'Query', 'Mutation'),
    ('care_mechanics',        'Query', 'Mutation'),
    ('care_service_requests', 'Query', 'Mutation'),
    ('care_yards',            'Query', 'Mutation'),
    ('care_services',         'Query', 'Mutation'),
    ('care_maintenance',      'Query', 'Mutation'),
    ('care_fuel_logs',        'Query', 'Mutation'),
    ('care_emergency',        'Query', 'Mutation'),
    ('care_notifications',    'Query', 'Mutation'),
    ('care_reviews',          'Query', 'Mutation'),
    ('care_verification',     'Query', 'Mutation'),
    ('care_parking',          'Query', 'Mutation'),
    ('care_spare_parts',      'Query', 'Mutation'),
    ('care_fuel_stations',    'Query', 'Mutation'),
    ('care_subscriptions',    'Query', 'Mutation'),
    ('care_fleet',            'Query', 'Mutation'),
    ('care_analytics',        'Query', 'Mutation'),
]

query_classes = []
mutation_classes = []

for module_name, query_class_name, mutation_class_name in module_classes:
    query_module    = __import__(f'{module_name}.schema', fromlist=[query_class_name])
    mutation_module = __import__(f'{module_name}.views',  fromlist=[mutation_class_name])

    query_class    = getattr(query_module,    query_class_name,    None)
    mutation_class = getattr(mutation_module, mutation_class_name, None)

    if query_class:
        query_classes.append(query_class)
    if mutation_class:
        mutation_classes.append(mutation_class)


@strawberry.type
class Query(*query_classes):
    pass


@strawberry.type
class Mutation(*mutation_classes):
    pass


schema = strawberry.Schema(query=Query, mutation=Mutation)
