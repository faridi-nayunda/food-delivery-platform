import strawberry
from typing import List


@strawberry.type
class DashboardStatsObject:
    total_revenue: float
    total_orders: int
    active_restaurants: int
    active_couriers: int
    pending_orders: int
    delivered_orders: int

@strawberry.type
class RevenueDataPoint:
    date: str
    amount: float

@strawberry.type
class AnalyticsObject:
    stats: DashboardStatsObject
    revenue_chart: List[RevenueDataPoint]
