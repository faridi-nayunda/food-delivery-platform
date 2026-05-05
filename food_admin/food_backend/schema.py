import strawberry

module_classes = [
    ('food_account',          'Query', 'Mutation'),
    ('food_uaa',              'Query', 'Mutation'),
    ('food_restaurants',      'Query', 'Mutation'),
    ('food_menus',            'Query', 'Mutation'),
    ('food_orders',           'Query', 'Mutation'),
    ('food_payments',         'Query', 'Mutation'),
    ('food_couriers',         'Query', 'Mutation'),
    ('food_reviews',          'Query', 'Mutation'),
    ('food_notifications',    'Query', 'Mutation'),
    ('food_analytics',        'Query', 'Mutation'),
]

query_classes = []
mutation_classes = []

for module_name, query_class_name, mutation_class_name in module_classes:
    try:
        query_module    = __import__(f'{module_name}.schema', fromlist=[query_class_name])
        query_class    = getattr(query_module,    query_class_name,    None)
        if query_class:
            query_classes.append(query_class)
    except ImportError:
        pass

    try:
        mutation_module = __import__(f'{module_name}.views',  fromlist=[mutation_class_name])
        mutation_class = getattr(mutation_module, mutation_class_name, None)
        if mutation_class:
            mutation_classes.append(mutation_class)
    except ImportError:
        pass


@strawberry.type
class Query(*query_classes if query_classes else [type('DummyQuery', (), {'dummy': strawberry.field(resolver=lambda: "dummy")})]):
    pass


@strawberry.type
class Mutation(*mutation_classes if mutation_classes else [type('DummyMutation', (), {'dummy': strawberry.field(resolver=lambda: "dummy")})]):
    pass


schema = strawberry.Schema(query=Query, mutation=Mutation)
