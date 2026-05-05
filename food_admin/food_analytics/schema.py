import strawberry
from strawberry.types import Info
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta

from food_dto.shared_dto import ResponseObjects, SingleResponse
from food_dto.analytics_dto import AnalyticsObject, DashboardStatsObject, RevenueDataPoint
from food_dto.enums import OrderStatus, RestaurantStatus, CourierStatus
from service_auth.decorators import login_required
from food_utils.cache_utils import CacheUtils


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_reports'])
    def get_dashboard_analytics(self, info: Info, use_cache: bool = True) -> SingleResponse[AnalyticsObject]:
        from food_orders.models import Order
        from food_restaurants.models import Restaurant
        from food_couriers.models import CourierProfile
        
        auth = info.context.auth
        
        cache_key = f"dashboard_analytics_{auth.user_id}"
        if use_cache:
            cached = CacheUtils.get_cached_data(cache_key)
            if cached:
                return SingleResponse(response=ResponseObjects.get_response(1), data=cached)
                
        # Calculate stats
        now = timezone.now()
        thirty_days_ago = now - timedelta(days=30)
        
        # Super admin sees all, merchant sees their own
        orders_qs = Order.objects.filter(is_deleted=False)
        restaurants_qs = Restaurant.objects.filter(is_deleted=False)
        
        if auth.profile_type == 'MERCHANT':
            orders_qs = orders_qs.filter(restaurant__owner__pk=auth.user_id)
            restaurants_qs = restaurants_qs.filter(owner__pk=auth.user_id)
            
        # Stats
        total_revenue = orders_qs.filter(status=OrderStatus.DELIVERED.value).aggregate(total=Sum('total'))['total'] or 0.0
        total_orders = orders_qs.count()
        active_restaurants = restaurants_qs.filter(status=RestaurantStatus.ACTIVE.value).count()
        active_couriers = CourierProfile.objects.filter(is_deleted=False, status__in=[CourierStatus.AVAILABLE.value, CourierStatus.ON_DELIVERY.value]).count()
        pending_orders = orders_qs.filter(status=OrderStatus.PENDING.value).count()
        delivered_orders = orders_qs.filter(status=OrderStatus.DELIVERED.value).count()
        
        stats = DashboardStatsObject(
            total_revenue=float(total_revenue),
            total_orders=total_orders,
            active_restaurants=active_restaurants,
            active_couriers=active_couriers,
            pending_orders=pending_orders,
            delivered_orders=delivered_orders,
        )
        
        # Revenue chart (last 30 days)
        # Simplified grouping for SQLite/Postgres compatibility
        chart_data = []
        for i in range(30):
            d = now - timedelta(days=29-i)
            start_of_day = d.replace(hour=0, minute=0, second=0, microsecond=0)
            end_of_day = d.replace(hour=23, minute=59, second=59, microsecond=999999)
            
            day_revenue = orders_qs.filter(
                status=OrderStatus.DELIVERED.value,
                created_at__gte=start_of_day,
                created_at__lte=end_of_day
            ).aggregate(total=Sum('total'))['total'] or 0.0
            
            chart_data.append(RevenueDataPoint(
                date=d.strftime('%Y-%m-%d'),
                amount=float(day_revenue)
            ))
            
        analytics = AnalyticsObject(
            stats=stats,
            revenue_chart=chart_data
        )
        
        # Cache for 10 minutes
        CacheUtils.set_cached_data(cache_key, analytics, timeout=600)

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=analytics,
        )
