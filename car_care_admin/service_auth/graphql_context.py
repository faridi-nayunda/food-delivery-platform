from strawberry.django.views import GraphQLView
from service_auth.auth_context import build_auth_context


class GraphQLContext:
    def __init__(self, request):
        self.request = request
        self.auth = build_auth_context(request)


class CustomGraphQLView(GraphQLView):
    def get_context(self, request, response):
        return GraphQLContext(request)
