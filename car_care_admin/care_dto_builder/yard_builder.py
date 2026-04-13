from care_dto.yard_dto import YardObject, YardVehicleObject, BuyerInquiryObject, SaleObject


class YardBuilder:

    @staticmethod
    def get_yard_data(unique_id: str):
        from care_yards.models import Yard
        yard = Yard.objects.filter(unique_id=unique_id).select_related('owner').first()
        if not yard:
            return None

        owner_profile = getattr(yard.owner, 'user_profile', None)

        return YardObject(
            unique_id=str(yard.unique_id),
            owner_id=str(owner_profile.unique_id) if owner_profile else str(yard.owner_id),
            name=yard.name,
            description=yard.description,
            address=yard.address,
            city=yard.city,
            region=yard.region,
            latitude=float(yard.latitude) if yard.latitude else None,
            longitude=float(yard.longitude) if yard.longitude else None,
            phone=yard.phone,
            email=yard.email,
            is_verified=yard.is_verified,
            logo_url=yard.logo_url,
            cover_image_url=yard.cover_image_url,
            rating=float(yard.rating),
            review_count=yard.review_count,
            status=yard.status,
            is_active=yard.is_active,
            created_at=str(yard.created_at) if yard.created_at else None,
        )

    @staticmethod
    def get_yard_vehicle_data(unique_id: str):
        from care_yards.models import YardVehicle
        v = YardVehicle.objects.filter(unique_id=unique_id).select_related('yard').first()
        if not v:
            return None

        return YardVehicleObject(
            unique_id=str(v.unique_id),
            yard_id=str(v.yard.unique_id),
            make=v.make,
            model=v.model,
            year=v.year,
            plate_number=v.plate_number,
            price=float(v.price),
            mileage=v.mileage,
            fuel_type=v.fuel_type,
            transmission=v.transmission,
            color=v.color,
            engine_size=v.engine_size,
            description=v.description,
            status=v.status,
            views=v.views,
            image_urls=v.image_urls,
            is_active=v.is_active,
            created_at=str(v.created_at) if v.created_at else None,
        )

    @staticmethod
    def get_buyer_inquiry_data(unique_id: str):
        from care_yards.models import BuyerInquiry
        inq = BuyerInquiry.objects.filter(unique_id=unique_id).select_related('yard', 'yard_vehicle').first()
        if not inq:
            return None

        return BuyerInquiryObject(
            unique_id=str(inq.unique_id),
            yard_id=str(inq.yard.unique_id),
            yard_vehicle_id=str(inq.yard_vehicle.unique_id) if inq.yard_vehicle else None,
            buyer_name=inq.buyer_name,
            buyer_phone=inq.buyer_phone,
            message=inq.message,
            status=inq.status,
            response=inq.response,
            responded_at=str(inq.responded_at) if inq.responded_at else None,
            created_at=str(inq.created_at) if inq.created_at else None,
        )

    @staticmethod
    def get_sale_data(unique_id: str):
        from care_yards.models import Sale
        sale = Sale.objects.filter(unique_id=unique_id).select_related('yard', 'yard_vehicle').first()
        if not sale:
            return None

        return SaleObject(
            unique_id=str(sale.unique_id),
            yard_id=str(sale.yard.unique_id),
            yard_vehicle_id=str(sale.yard_vehicle.unique_id),
            buyer_name=sale.buyer_name,
            buyer_phone=sale.buyer_phone,
            sale_price=float(sale.sale_price),
            sale_date=str(sale.sale_date) if sale.sale_date else None,
            notes=sale.notes,
            created_at=str(sale.created_at) if sale.created_at else None,
        )
