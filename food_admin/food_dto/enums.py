import strawberry
from food_dto.base import BaseChoiceEnum


# -- User Types -------------------------------------------------------------

class UserProfileType(BaseChoiceEnum):
    SUPER_ADMIN = 'SUPER_ADMIN'
    ADMIN       = 'ADMIN'
    CUSTOMER    = 'CUSTOMER'
    MERCHANT    = 'MERCHANT'
    COURIER     = 'COURIER'

UserProfileTypeEnum = strawberry.enum(UserProfileType)


# -- Time Range ---------------------------------------------------------------

class TimeRange(BaseChoiceEnum):
    TODAY      = 'TODAY'
    THIS_WEEK  = 'THIS_WEEK'
    THIS_MONTH = 'THIS_MONTH'
    THIS_YEAR  = 'THIS_YEAR'

TimeRangeEnum = strawberry.enum(TimeRange)


# -- Day of Week --------------------------------------------------------------

class DayOfWeek(BaseChoiceEnum):
    MONDAY    = 'MONDAY'
    TUESDAY   = 'TUESDAY'
    WEDNESDAY = 'WEDNESDAY'
    THURSDAY  = 'THURSDAY'
    FRIDAY    = 'FRIDAY'
    SATURDAY  = 'SATURDAY'
    SUNDAY    = 'SUNDAY'

DayOfWeekEnum = strawberry.enum(DayOfWeek)


# -- Restaurant ---------------------------------------------------------------

class RestaurantStatus(BaseChoiceEnum):
    PENDING   = 'PENDING'
    ACTIVE    = 'ACTIVE'
    SUSPENDED = 'SUSPENDED'
    CLOSED    = 'CLOSED'

RestaurantStatusEnum = strawberry.enum(RestaurantStatus)

class RestaurantCategory(BaseChoiceEnum):
    FAST_FOOD   = 'FAST_FOOD'
    FINE_DINING = 'FINE_DINING'
    CAFE        = 'CAFE'
    BAKERY      = 'BAKERY'
    GROCERY     = 'GROCERY'
    PIZZA       = 'PIZZA'
    SUSHI       = 'SUSHI'
    INDIAN      = 'INDIAN'
    CHINESE     = 'CHINESE'
    LOCAL       = 'LOCAL'

RestaurantCategoryEnum = strawberry.enum(RestaurantCategory)


# -- Menu ---------------------------------------------------------------------

class MenuItemStatus(BaseChoiceEnum):
    AVAILABLE    = 'AVAILABLE'
    UNAVAILABLE  = 'UNAVAILABLE'
    OUT_OF_STOCK = 'OUT_OF_STOCK'

MenuItemStatusEnum = strawberry.enum(MenuItemStatus)


# -- Order --------------------------------------------------------------------

class OrderStatus(BaseChoiceEnum):
    PENDING          = 'PENDING'
    CONFIRMED        = 'CONFIRMED'
    PREPARING        = 'PREPARING'
    READY_FOR_PICKUP = 'READY_FOR_PICKUP'
    PICKED_UP        = 'PICKED_UP'
    DELIVERING       = 'DELIVERING'
    DELIVERED        = 'DELIVERED'
    CANCELLED        = 'CANCELLED'
    REFUNDED         = 'REFUNDED'

OrderStatusEnum = strawberry.enum(OrderStatus)


# -- Payment ------------------------------------------------------------------

class PaymentStatus(BaseChoiceEnum):
    PENDING   = 'PENDING'
    COMPLETED = 'COMPLETED'
    FAILED    = 'FAILED'
    REFUNDED  = 'REFUNDED'

PaymentStatusEnum = strawberry.enum(PaymentStatus)

class PaymentMethod(BaseChoiceEnum):
    CASH         = 'CASH'
    CARD         = 'CARD'
    MOBILE_MONEY = 'MOBILE_MONEY'

PaymentMethodEnum = strawberry.enum(PaymentMethod)


# -- Courier ------------------------------------------------------------------

class CourierStatus(BaseChoiceEnum):
    OFFLINE     = 'OFFLINE'
    AVAILABLE   = 'AVAILABLE'
    ON_DELIVERY = 'ON_DELIVERY'

CourierStatusEnum = strawberry.enum(CourierStatus)

class DeliveryStatus(BaseChoiceEnum):
    ASSIGNED   = 'ASSIGNED'
    ACCEPTED   = 'ACCEPTED'
    PICKED_UP  = 'PICKED_UP'
    DELIVERING = 'DELIVERING'
    DELIVERED  = 'DELIVERED'
    FAILED     = 'FAILED'

DeliveryStatusEnum = strawberry.enum(DeliveryStatus)
