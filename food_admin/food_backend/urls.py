from django.contrib import admin
from django.views.decorators.csrf import csrf_exempt
from django.urls import path, include, re_path
from django.conf import settings
from django.views.static import serve

from strawberry.django.views import GraphQLView
from food_backend.schema import schema
from service_auth.graphql_context import CustomGraphQLView
from food_backend.upload_views import upload_file

class APIView(CustomGraphQLView):
    graphiql = settings.DEBUG

urlpatterns = [
    path('admin/', admin.site.urls),
    # Will add oauth token later when food_account exists:
    # path('oauth2/access_token', csrf_exempt(CustomAccessTokenView.as_view())),
    path('api/', csrf_exempt(APIView.as_view(schema=schema))),
    path('api/upload/<str:folder>/', upload_file),
    path('o/', include('oauth2_provider.urls', namespace='oauth2_provider')),

    # Serve static and media files in both debug and production
    re_path(r'^static/(?P<path>.*)$', serve, {'document_root': settings.STATIC_ROOT}),
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]
