from care_dto.garages_dto import (
    GarageObject,
    GarageServiceObject,
    GarageHoursObject,
    GarageBranchObject,
    StaffObject,
    GarageCustomerObject,
)


class GaragesBuilder:

    @staticmethod
    def get_garage_data(unique_id: str, include_details: bool = False):
        from care_garages.models import Garage
        garage = Garage.objects.filter(unique_id=unique_id).select_related('owner').first()
        if not garage:
            return None

        owner_profile = getattr(garage.owner, 'user_profile', None)
        owner_name = f'{garage.owner.first_name} {garage.owner.last_name}'.strip()

        services = None
        hours = None
        branches = None
        staff = None

        if include_details:
            services = [
                GaragesBuilder.get_garage_service_data(str(s.unique_id))
                for s in garage.services.filter(is_deleted=False, is_active=True)
            ]
            hours = [
                GaragesBuilder.get_garage_hours_data(str(h.unique_id))
                for h in garage.hours.filter(is_deleted=False, is_active=True)
            ]
            branches = [
                GaragesBuilder.get_garage_branch_data(str(b.unique_id))
                for b in garage.branches.filter(is_deleted=False, is_active=True)
            ]
            staff = [
                GaragesBuilder.get_staff_data(str(st.unique_id))
                for st in garage.staff.filter(is_deleted=False, is_active=True)
            ]

        return GarageObject(
            unique_id=str(garage.unique_id),
            owner_unique_id=str(owner_profile.unique_id) if owner_profile else '',
            owner_name=owner_name,
            name=garage.name,
            description=garage.description,
            type=garage.type,
            status=garage.status,
            phone=garage.phone,
            email=garage.email,
            address=garage.address,
            city=garage.city,
            region=garage.region,
            latitude=float(garage.latitude) if garage.latitude else None,
            longitude=float(garage.longitude) if garage.longitude else None,
            cover_image_url=garage.cover_image_url,
            rating=float(garage.rating),
            review_count=garage.review_count,
            is_verified=garage.is_verified,
            is_active=garage.is_active,
            services=services,
            hours=hours,
            branches=branches,
            staff=staff,
        )

    @staticmethod
    def get_garage_service_data(unique_id: str):
        from care_garages.models import GarageService
        service = GarageService.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not service:
            return None

        return GarageServiceObject(
            unique_id=str(service.unique_id),
            garage_unique_id=str(service.garage.unique_id),
            name=service.name,
            name_en=service.name_en,
            category=service.category,
            description=service.description,
            base_price=float(service.base_price),
            estimated_minutes=service.estimated_minutes,
            is_active=service.is_active,
        )

    @staticmethod
    def get_garage_hours_data(unique_id: str):
        from care_garages.models import GarageHours
        hours = GarageHours.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not hours:
            return None

        return GarageHoursObject(
            unique_id=str(hours.unique_id),
            garage_unique_id=str(hours.garage.unique_id),
            day_of_week=hours.day_of_week,
            open_time=hours.open_time,
            close_time=hours.close_time,
            is_closed=hours.is_closed,
            is_active=hours.is_active,
        )

    @staticmethod
    def get_garage_branch_data(unique_id: str):
        from care_garages.models import GarageBranch
        branch = GarageBranch.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not branch:
            return None

        return GarageBranchObject(
            unique_id=str(branch.unique_id),
            garage_unique_id=str(branch.garage.unique_id),
            name=branch.name,
            address=branch.address,
            city=branch.city,
            region=branch.region,
            latitude=float(branch.latitude) if branch.latitude else None,
            longitude=float(branch.longitude) if branch.longitude else None,
            phone=branch.phone,
            is_active=branch.is_active,
        )

    @staticmethod
    def get_staff_data(unique_id: str):
        from care_garages.models import Staff
        staff = Staff.objects.filter(unique_id=unique_id).select_related('garage').first()
        if not staff:
            return None

        return StaffObject(
            unique_id=str(staff.unique_id),
            garage_unique_id=str(staff.garage.unique_id),
            name=staff.name,
            phone=staff.phone,
            role=staff.role,
            specialties=staff.specialties if staff.specialties else [],
            is_active=staff.is_active,
        )

    @staticmethod
    def get_garage_customer_data(unique_id: str):
        from care_garages.models import GarageCustomer
        customer = GarageCustomer.objects.filter(unique_id=unique_id).select_related('garage', 'user').first()
        if not customer:
            return None

        user_unique_id = None
        if customer.user:
            user_profile = getattr(customer.user, 'user_profile', None)
            user_unique_id = str(user_profile.unique_id) if user_profile else None

        return GarageCustomerObject(
            unique_id=str(customer.unique_id),
            garage_unique_id=str(customer.garage.unique_id),
            user_unique_id=user_unique_id,
            name=customer.name,
            phone=customer.phone,
            notes=customer.notes,
            is_active=customer.is_active,
        )
