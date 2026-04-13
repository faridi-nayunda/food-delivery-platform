import strawberry
from typing import List, Optional


@strawberry.type
class StatObject:
    label: str = ''
    value: float = 0
    change: Optional[float] = None


@strawberry.type
class ChartPointObject:
    label: str = ''
    value: float = 0


@strawberry.type
class AdminDashboardObject:
    total_users: int = 0
    total_garages: int = 0
    total_mechanics: int = 0
    total_yards: int = 0
    total_bookings: int = 0
    total_revenue: float = 0
    new_users_this_month: int = 0
    pending_verifications: int = 0


@strawberry.type
class GarageAnalyticsObject:
    total_bookings: int = 0
    total_jobs: int = 0
    total_revenue: float = 0
    total_customers: int = 0
    avg_rating: float = 0
    monthly_revenue: Optional[List[ChartPointObject]] = None


@strawberry.type
class MechanicAnalyticsObject:
    total_requests: int = 0
    completed_requests: int = 0
    total_earnings: float = 0
    avg_rating: float = 0
    monthly_earnings: Optional[List[ChartPointObject]] = None


@strawberry.type
class YardAnalyticsObject:
    total_vehicles: int = 0
    total_sold: int = 0
    total_revenue: float = 0
    total_inquiries: int = 0
    avg_rating: float = 0
    monthly_sales: Optional[List[ChartPointObject]] = None
