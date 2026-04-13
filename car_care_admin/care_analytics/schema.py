import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.analytics_dto import AdminDashboardObject, GarageAnalyticsObject, MechanicAnalyticsObject, YardAnalyticsObject
from service_auth.decorators import login_required, authenticated_required


@strawberry.type
class Query:

    @strawberry.field
    @login_required(['can_view_reports'])
    def admin_dashboard(self, info: Info) -> SingleResponse[AdminDashboardObject]:
        from django.contrib.auth.models import User
        from care_garages.models import Garage
        from care_mechanics.models import MechanicProfile
        from care_yards.models import Yard
        from care_bookings.models import Booking
        from care_verification.models import VerificationRequest
        from django.utils import timezone

        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        data = AdminDashboardObject(
            total_users=User.objects.filter(is_active=True).count(),
            total_garages=Garage.objects.filter(is_deleted=False).count(),
            total_mechanics=MechanicProfile.objects.filter(is_deleted=False).count(),
            total_yards=Yard.objects.filter(is_deleted=False).count(),
            total_bookings=Booking.objects.filter(is_deleted=False).count(),
            total_revenue=0,
            new_users_this_month=User.objects.filter(date_joined__gte=month_start).count(),
            pending_verifications=VerificationRequest.objects.filter(status='PENDING').count(),
        )
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_reports'])
    def garage_analytics(self, info: Info, garage_id: str) -> SingleResponse[GarageAnalyticsObject]:
        from care_garages.models import Garage
        from care_bookings.models import Booking
        from care_jobs.models import Job
        from care_garages.models import GarageCustomer

        garage = Garage.objects.filter(unique_id=garage_id).first()
        if not garage:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        data = GarageAnalyticsObject(
            total_bookings=Booking.objects.filter(garage=garage, is_deleted=False).count(),
            total_jobs=Job.objects.filter(garage=garage, is_deleted=False).count(),
            total_revenue=0,
            total_customers=GarageCustomer.objects.filter(garage=garage, is_deleted=False).count(),
            avg_rating=garage.rating,
        )
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @authenticated_required()
    def mechanic_analytics(self, info: Info) -> SingleResponse[MechanicAnalyticsObject]:
        from care_mechanics.models import MechanicProfile
        from care_service_requests.models import ServiceRequest

        auth = info.context.auth
        mechanic = MechanicProfile.objects.filter(user_id=auth.user_id).first()
        if not mechanic:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        requests = ServiceRequest.objects.filter(mechanic=mechanic, is_deleted=False)
        data = MechanicAnalyticsObject(
            total_requests=requests.count(),
            completed_requests=requests.filter(status='COMPLETED').count(),
            total_earnings=0,
            avg_rating=mechanic.rating,
        )
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)

    @strawberry.field
    @login_required(['can_view_reports'])
    def yard_analytics(self, info: Info, yard_id: str) -> SingleResponse[YardAnalyticsObject]:
        from care_yards.models import Yard, YardVehicle, BuyerInquiry, Sale
        from django.db.models import Sum

        yard = Yard.objects.filter(unique_id=yard_id).first()
        if not yard:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        total_revenue = Sale.objects.filter(yard=yard).aggregate(total=Sum('sale_price'))['total'] or 0

        data = YardAnalyticsObject(
            total_vehicles=YardVehicle.objects.filter(yard=yard, is_deleted=False).count(),
            total_sold=YardVehicle.objects.filter(yard=yard, status='SOLD').count(),
            total_revenue=total_revenue,
            total_inquiries=BuyerInquiry.objects.filter(yard=yard, is_deleted=False).count(),
            avg_rating=yard.rating,
        )
        return SingleResponse(response=ResponseObjects.get_response(1), data=data)
