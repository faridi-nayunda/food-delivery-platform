import strawberry
from strawberry.types import Info

from care_dto.shared_dto import ResponseObjects, SingleResponse
from care_dto.fuel_station_dto import FuelStationObject, FuelStationInput
from care_dto_builder.fuel_station_builder import FuelStationBuilder
from service_auth.decorators import login_required


@strawberry.type
class Mutation:

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def create_fuel_station(self, info: Info, input: FuelStationInput) -> SingleResponse[FuelStationObject]:
        from care_fuel_stations.models import FuelStation

        station = FuelStation.objects.create(
            name=input.name,
            brand=input.brand,
            address=input.address,
            city=input.city,
            latitude=input.latitude,
            longitude=input.longitude,
            has_diesel=input.has_diesel if input.has_diesel is not None else True,
            has_petrol=input.has_petrol if input.has_petrol is not None else True,
            has_ev=input.has_ev if input.has_ev is not None else False,
            price_per_liter=input.price_per_liter,
        )

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FuelStationBuilder.get_fuel_station_data(str(station.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def update_fuel_station(self, info: Info, input: FuelStationInput) -> SingleResponse[FuelStationObject]:
        from care_fuel_stations.models import FuelStation

        station = FuelStation.objects.filter(unique_id=input.unique_id, is_deleted=False).first()
        if not station:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        if input.name:
            station.name = input.name
        if input.brand is not None:
            station.brand = input.brand
        if input.address:
            station.address = input.address
        if input.city:
            station.city = input.city
        if input.latitude:
            station.latitude = input.latitude
        if input.longitude:
            station.longitude = input.longitude
        if input.has_diesel is not None:
            station.has_diesel = input.has_diesel
        if input.has_petrol is not None:
            station.has_petrol = input.has_petrol
        if input.has_ev is not None:
            station.has_ev = input.has_ev
        if input.price_per_liter is not None:
            station.price_per_liter = input.price_per_liter

        station.save()

        return SingleResponse(
            response=ResponseObjects.get_response(1),
            data=FuelStationBuilder.get_fuel_station_data(str(station.unique_id)),
        )

    @strawberry.mutation
    @login_required(['can_manage_settings'])
    def delete_fuel_station(self, info: Info, unique_id: str) -> SingleResponse[None]:
        from care_fuel_stations.models import FuelStation

        station = FuelStation.objects.filter(unique_id=unique_id, is_deleted=False).first()
        if not station:
            return SingleResponse(response=ResponseObjects.get_response(9), data=None)

        station.is_deleted = True
        station.is_active = False
        station.save()

        return SingleResponse(response=ResponseObjects.get_response(1), data=None)
