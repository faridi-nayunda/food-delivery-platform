import strawberry
from strawberry.types import Info
from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_utils.cache_utils import CacheUtils
from service_auth.decorators import login_required

@strawberry.type
class Mutation:
    
    @strawberry.mutation
    @login_required(['can_view_reports'])
    def refresh_analytics_cache(self, info: Info) -> SingleResponse[None]:
        auth = info.context.auth
        cache_key = f"dashboard_analytics_{auth.user_id}"
        CacheUtils.invalidate_cache(cache_key)
        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
