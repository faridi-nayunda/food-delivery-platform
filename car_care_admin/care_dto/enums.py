import strawberry
from care_dto.base import BaseChoiceEnum


# -- User Profile Type --------------------------------------------------------

class UserProfileType(BaseChoiceEnum):
    SUPER_ADMIN   = 'SUPER_ADMIN'
    ADMIN         = 'ADMIN'
    CAR_OWNER     = 'CAR_OWNER'
    GARAGE_OWNER  = 'GARAGE_OWNER'
    YARD_OWNER    = 'YARD_OWNER'
    MECHANIC      = 'MECHANIC'

UserProfileTypeEnum = strawberry.enum(UserProfileType)


# -- Time Range ---------------------------------------------------------------

class TimeRange(BaseChoiceEnum):
    TODAY      = 'TODAY'
    THIS_WEEK  = 'THIS_WEEK'
    THIS_MONTH = 'THIS_MONTH'
    THIS_YEAR  = 'THIS_YEAR'

TimeRangeEnum = strawberry.enum(TimeRange)


# -- Vehicle Status -----------------------------------------------------------

class VehicleStatus(BaseChoiceEnum):
    ACTIVE   = 'ACTIVE'
    INACTIVE = 'INACTIVE'
    SOLD     = 'SOLD'

VehicleStatusEnum = strawberry.enum(VehicleStatus)


# -- Fuel Type ----------------------------------------------------------------

class FuelType(BaseChoiceEnum):
    PETROL   = 'PETROL'
    DIESEL   = 'DIESEL'
    ELECTRIC = 'ELECTRIC'
    HYBRID   = 'HYBRID'

FuelTypeEnum = strawberry.enum(FuelType)


# -- Transmission -------------------------------------------------------------

class Transmission(BaseChoiceEnum):
    AUTOMATIC = 'AUTOMATIC'
    MANUAL    = 'MANUAL'

TransmissionEnum = strawberry.enum(Transmission)


# -- Garage Type --------------------------------------------------------------

class GarageType(BaseChoiceEnum):
    WORKSHOP   = 'WORKSHOP'
    SPECIALIST = 'SPECIALIST'
    FUNDI      = 'FUNDI'
    DEALER     = 'DEALER'

GarageTypeEnum = strawberry.enum(GarageType)


# -- Garage Status ------------------------------------------------------------

class GarageStatus(BaseChoiceEnum):
    ACTIVE               = 'ACTIVE'
    INACTIVE             = 'INACTIVE'
    SUSPENDED            = 'SUSPENDED'
    PENDING_VERIFICATION = 'PENDING_VERIFICATION'

GarageStatusEnum = strawberry.enum(GarageStatus)


# -- Service Category ---------------------------------------------------------

class ServiceCategory(BaseChoiceEnum):
    ENGINE       = 'ENGINE'
    ELECTRICAL   = 'ELECTRICAL'
    BRAKES       = 'BRAKES'
    TIRES        = 'TIRES'
    BODY         = 'BODY'
    PAINTING     = 'PAINTING'
    AC           = 'AC'
    GEARBOX      = 'GEARBOX'
    TRANSMISSION = 'TRANSMISSION'
    SUSPENSION   = 'SUSPENSION'
    EXHAUST      = 'EXHAUST'
    GENERAL      = 'GENERAL'

ServiceCategoryEnum = strawberry.enum(ServiceCategory)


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


# -- Booking Status -----------------------------------------------------------

class BookingStatus(BaseChoiceEnum):
    PENDING     = 'PENDING'
    CONFIRMED   = 'CONFIRMED'
    IN_PROGRESS = 'IN_PROGRESS'
    COMPLETED   = 'COMPLETED'
    CANCELLED   = 'CANCELLED'
    NO_SHOW     = 'NO_SHOW'

BookingStatusEnum = strawberry.enum(BookingStatus)


# -- Job Status ---------------------------------------------------------------

class JobStatus(BaseChoiceEnum):
    SCHEDULED   = 'SCHEDULED'
    IN_PROGRESS = 'IN_PROGRESS'
    PAUSED      = 'PAUSED'
    COMPLETED   = 'COMPLETED'
    CANCELLED   = 'CANCELLED'

JobStatusEnum = strawberry.enum(JobStatus)


# -- Request Urgency ----------------------------------------------------------

class RequestUrgency(BaseChoiceEnum):
    LOW       = 'LOW'
    MEDIUM    = 'MEDIUM'
    HIGH      = 'HIGH'
    EMERGENCY = 'EMERGENCY'

RequestUrgencyEnum = strawberry.enum(RequestUrgency)


# -- Request Status (Service Requests) ----------------------------------------

class RequestStatus(BaseChoiceEnum):
    PENDING   = 'PENDING'
    ACCEPTED  = 'ACCEPTED'
    DECLINED  = 'DECLINED'
    EXPIRED   = 'EXPIRED'
    COMPLETED = 'COMPLETED'
    CANCELLED = 'CANCELLED'

RequestStatusEnum = strawberry.enum(RequestStatus)


# -- Yard Vehicle Status ------------------------------------------------------

class YardVehicleStatus(BaseChoiceEnum):
    AVAILABLE          = 'AVAILABLE'
    RESERVED           = 'RESERVED'
    SOLD               = 'SOLD'
    PENDING_INSPECTION = 'PENDING_INSPECTION'

YardVehicleStatusEnum = strawberry.enum(YardVehicleStatus)


# -- Inquiry Status -----------------------------------------------------------

class InquiryStatus(BaseChoiceEnum):
    NEW         = 'NEW'
    CONTACTED   = 'CONTACTED'
    NEGOTIATING = 'NEGOTIATING'
    CLOSED      = 'CLOSED'
    CONVERTED   = 'CONVERTED'

InquiryStatusEnum = strawberry.enum(InquiryStatus)


# -- Emergency Type -----------------------------------------------------------

class EmergencyType(BaseChoiceEnum):
    BREAKDOWN    = 'BREAKDOWN'
    ACCIDENT     = 'ACCIDENT'
    FLAT_TIRE    = 'FLAT_TIRE'
    BATTERY_DEAD = 'BATTERY_DEAD'
    FUEL_EMPTY   = 'FUEL_EMPTY'
    TOWING       = 'TOWING'
    OTHER        = 'OTHER'

EmergencyTypeEnum = strawberry.enum(EmergencyType)


# -- Emergency Status ---------------------------------------------------------

class EmergencyStatus(BaseChoiceEnum):
    REQUESTED = 'REQUESTED'
    ACCEPTED  = 'ACCEPTED'
    EN_ROUTE  = 'EN_ROUTE'
    ON_SCENE  = 'ON_SCENE'
    RESOLVED  = 'RESOLVED'
    CANCELLED = 'CANCELLED'

EmergencyStatusEnum = strawberry.enum(EmergencyStatus)


# -- Notification Type --------------------------------------------------------

class NotificationType(BaseChoiceEnum):
    SERVICE_ALERT  = 'SERVICE_ALERT'
    BOOKING_UPDATE = 'BOOKING_UPDATE'
    JOB_UPDATE     = 'JOB_UPDATE'
    NEW_INQUIRY    = 'NEW_INQUIRY'
    PAYMENT        = 'PAYMENT'
    REVIEW         = 'REVIEW'
    SYSTEM         = 'SYSTEM'
    EMERGENCY      = 'EMERGENCY'
    VERIFICATION   = 'VERIFICATION'
    PROMOTION      = 'PROMOTION'

NotificationTypeEnum = strawberry.enum(NotificationType)


# -- Parking Type -------------------------------------------------------------

class ParkingType(BaseChoiceEnum):
    STREET         = 'STREET'
    LOT            = 'LOT'
    GARAGE_PARKING = 'GARAGE_PARKING'
    PRIVATE        = 'PRIVATE'

ParkingTypeEnum = strawberry.enum(ParkingType)


# -- Reservation Status -------------------------------------------------------

class ReservationStatus(BaseChoiceEnum):
    ACTIVE    = 'ACTIVE'
    COMPLETED = 'COMPLETED'
    CANCELLED = 'CANCELLED'
    EXPIRED   = 'EXPIRED'

ReservationStatusEnum = strawberry.enum(ReservationStatus)


# -- Verification Status ------------------------------------------------------

class VerificationStatus(BaseChoiceEnum):
    PENDING  = 'PENDING'
    APPROVED = 'APPROVED'
    REJECTED = 'REJECTED'
    EXPIRED  = 'EXPIRED'

VerificationStatusEnum = strawberry.enum(VerificationStatus)


# -- Plan Interval ------------------------------------------------------------

class PlanInterval(BaseChoiceEnum):
    MONTHLY   = 'MONTHLY'
    QUARTERLY = 'QUARTERLY'
    YEARLY    = 'YEARLY'

PlanIntervalEnum = strawberry.enum(PlanInterval)


# -- Subscription Status ------------------------------------------------------

class SubscriptionStatus(BaseChoiceEnum):
    ACTIVE   = 'ACTIVE'
    CANCELLED = 'CANCELLED'
    EXPIRED  = 'EXPIRED'
    PAST_DUE = 'PAST_DUE'

SubscriptionStatusEnum = strawberry.enum(SubscriptionStatus)
