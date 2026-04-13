from care_dto.garage_dto import (
    GarageObject,
    GarageServiceObject,
    GarageHoursObject,
    GarageBranchObject,
    StaffObject,
    GarageCustomerObject,
)


class GarageBuilder:

    @staticmethod
    def get_garage_data(unique_id: str, include_details: bool = False):
        from care_garages.models import Garage
        g = Garage.objects.filter(unique_id=unique_id).first()
        if not g:
            return None

        services = None
        hours = None

        if include_details:
            services = [
                GarageBuilder.get_garage_service_data(str(s.unique_id))
                for s in g.services.filter(is_deleted=False, is_active=True)
            ]
            hours = [
                GarageBuilder.get_garage_hours_data(str(h.unique_id))
                for h in g.hours.filter(is_deleted=False, is_active=True)
            ]

        return GarageObject(
            unique_id=str(g.unique_id),
            owner_id=str(g.owner_id),
            name=g.name,
            description=g.description,
            garage_type=g.garage_type,
            phone=g.phone,
            email=g.email,
            address=g.address,
            city=g.city,
            region=g.region,
            latitude=float(g.latitude) if g.latitude else None,
            longitude=float(g.longitude) if g.longitude else None,
            rating=float(g.rating),
            review_count=g.review_count,
            is_verified=g.is_verified,
            cover_image_url=g.cover_image_url,
            logo_url=g.logo_url,
            status=g.status,
            is_active=g.is_active,
            created_at=str(g.created_at) if g.created_at else None,
            services=services,
            hours=hours,
        )

    @staticmethod
    def get_garage_service_data(unique_id: str):
        from care_garages.models import GarageService
        s = GarageService.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not s:
            return None
        return GarageServiceObject(
            unique_id=str(s.unique_id),
            garage_id=str(s.garage.unique_id),
            name=s.name,
            name_en=s.name_en,
            category=s.category,
            description=s.description,
            base_price=float(s.base_price),
            estimated_minutes=s.estimated_minutes,
            is_active=s.is_active,
        )

    @staticmethod
    def get_garage_hours_data(unique_id: str):
        from care_garages.models import GarageHours
        h = GarageHours.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not h:
            return None
        return GarageHoursObject(
            unique_id=str(h.unique_id),
            garage_id=str(h.garage.unique_id),
            day_of_week=h.day_of_week,
            open_time=h.open_time,
            close_time=h.close_time,
            is_closed=h.is_closed,
        )

    @staticmethod
    def get_garage_branch_data(unique_id: str):
        from care_garages.models import GarageBranch
        b = GarageBranch.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not b:
            return None
        return GarageBranchObject(
            unique_id=str(b.unique_id),
            garage_id=str(b.garage.unique_id),
            name=b.name,
            address=b.address,
            city=b.city,
            region=b.region,
            latitude=float(b.latitude) if b.latitude else None,
            longitude=float(b.longitude) if b.longitude else None,
            phone=b.phone,
            is_active=b.is_active,
        )

    @staticmethod
    def get_staff_data(unique_id: str):
        from care_garages.models import Staff
        st = Staff.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not st:
            return None
        return StaffObject(
            unique_id=str(st.unique_id),
            garage_id=str(st.garage.unique_id),
            name=st.name,
            phone=st.phone,
            role=st.role,
            specialties=st.specialties,
            is_active=st.is_active,
            joined_at=str(st.joined_at) if st.joined_at else None,
        )

    @staticmethod
    def get_garage_customer_data(unique_id: str):
        from care_garages.models import GarageCustomer
        c = GarageCustomer.objects.filter(unique_id=unique_id).select_related('garage', 'user').first()
        if not c:
            return None
        return GarageCustomerObject(
            unique_id=str(c.unique_id),
            garage_id=str(c.garage.unique_id),
            name=c.name,
            phone=c.phone,
            total_spent=float(c.total_spent),
            visit_count=c.visit_count,
            last_visit=str(c.last_visit) if c.last_visit else None,
            notes=c.notes,
        )
