from django.contrib import admin
from django.views.decorators.csrf import csrf_exempt
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from strawberry.django.views import GraphQLView
from care_backend.schema import schema
from service_auth.graphql_context import CustomGraphQLView
from care_account.views import CustomAccessTokenView
from care_backend.upload_views import upload_file
from care_utils.permission_seeder import seed_permissions_and_roles


class APIView(CustomGraphQLView):
    graphiql = settings.DEBUG


urlpatterns = [
    path('admin/', admin.site.urls),
    path('oauth2/access_token', csrf_exempt(CustomAccessTokenView.as_view())),
    path('api/', csrf_exempt(APIView.as_view(schema=schema))),
    path('api/upload/<str:folder>/', upload_file),
    path('o/', include('oauth2_provider.urls', namespace='oauth2_provider')),
]

# Serve static and media files regardless of DEBUG
# urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
# urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

 # Serve static and media files in both debug and production
re_path(r'^static/(?P<path>.*)$', serve, {'document_root': settings.STATIC_ROOT}),
re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),

# Seed default permissions and roles on startup
seed_permissions_and_roles()
