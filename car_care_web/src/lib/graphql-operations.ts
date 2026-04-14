// ---------------------------------------------------------------------------
// Field fragments (reusable field selections)
// ---------------------------------------------------------------------------

const RESP = `response { id status code message }`;
const PAGE = `page { totalElements currentPageNumber numberOfPages hasNextPage hasPreviousPage }`;

const USER_F = `
  uniqueId firstName lastName email profileType photo
  isActive isVerified createdAt
`;

const GARAGE_F = `
  uniqueId name description address city region phone email
  garageType status logoUrl coverImageUrl latitude longitude
  isVerified rating createdAt
  owner { uniqueId firstName lastName }
`;

const VEHICLE_F = `
  uniqueId make model year plateNumber mileage fuelType color
  engineSize transmission imageUrl status createdAt
`;

const BOOKING_F = `
  uniqueId date timeSlot status notes totalAmount createdAt
  user { uniqueId firstName lastName }
  garage { uniqueId name }
  vehicle { uniqueId make model }
  service { uniqueId name }
`;

const JOB_F = `
  uniqueId description status amount notes createdAt
  garage { uniqueId name }
  vehicle { uniqueId make model }
  mechanic { uniqueId user { firstName lastName } }
  booking { uniqueId }
  jobUpdates { status note createdAt }
`;

const MECHANIC_F = `
  uniqueId bio experienceYears specialties serviceRegions
  hasWorkshop workshopAddress comesToHome hourlyRate coverImageUrl
  isAvailable isVerified rating latitude longitude createdAt
  user { uniqueId firstName lastName email }
`;

const SERVICE_REQUEST_F = `
  uniqueId description location urgency status scheduledDate
  estimatedCost notes createdAt
  requester { uniqueId firstName lastName }
  mechanic { uniqueId user { firstName lastName } }
  vehicle { uniqueId make model }
`;

const YARD_F = `
  uniqueId name description address city region phone email
  logoUrl coverImageUrl status isVerified latitude longitude createdAt
  owner { uniqueId firstName lastName }
`;

const YARD_VEHICLE_F = `
  uniqueId make model year plateNumber price mileage fuelType
  transmission color engineSize description status imageUrls createdAt
`;

const EMERGENCY_F = `
  uniqueId emergencyType description latitude longitude address status createdAt
  user { uniqueId firstName lastName }
  vehicle { uniqueId make model }
`;

const NOTIFICATION_F = `uniqueId title message notificationType isRead createdAt`;

const REVIEW_F = `
  uniqueId rating comment createdAt
  user { uniqueId firstName lastName }
  garage { uniqueId name }
  mechanic { uniqueId user { firstName lastName } }
  yard { uniqueId name }
`;

const VERIFICATION_F = `
  uniqueId entityType entityId documentUrls status reason createdAt
  requester { uniqueId firstName lastName }
`;

const PARKING_F = `
  uniqueId name address city latitude longitude capacity availableSpots
  pricePerHour parkingType isActive createdAt
`;

const SPARE_PART_F = `
  uniqueId name nameEn description price brand compatibility imageUrl inStock createdAt
  category { uniqueId name }
`;

const FUEL_STATION_F = `
  uniqueId name brand address city latitude longitude
  hasDiesel hasPetrol hasEv pricePerLiter isActive createdAt
`;

const PLAN_F = `uniqueId name nameEn description price interval features isActive createdAt`;

const SUBSCRIPTION_F = `
  uniqueId status startDate endDate autoRenew createdAt
  user { uniqueId firstName lastName }
  plan { uniqueId name price }
`;

const FUEL_LOG_F = `
  uniqueId liters costPerLiter totalCost mileage station date notes createdAt
  vehicle { uniqueId make model }
`;

const MAINTENANCE_F = `
  uniqueId serviceName serviceNameEn kmInterval monthInterval
  lastServiceDate lastServiceMileage nextDueDate nextDueMileage
  isOverdue createdAt
  vehicle { uniqueId make model }
`;

const GARAGE_SERVICE_F = `
  uniqueId name nameEn category basePrice estimatedMinutes description isActive createdAt
`;

const STAFF_F = `uniqueId name role phone isActive createdAt`;

const CUSTOMER_F = `uniqueId name phone notes createdAt`;

const BRANCH_F = `uniqueId name address city phone isActive createdAt`;

const SALE_F = `
  uniqueId buyerName buyerPhone salePrice saleDate notes createdAt
  yardVehicle { uniqueId make model }
`;

const INQUIRY_F = `
  uniqueId buyerName buyerPhone message response status createdAt
  yardVehicle { uniqueId make model }
`;

// ---------------------------------------------------------------------------
// AUTH
// ---------------------------------------------------------------------------

export const MY_PROFILE = `
  query MyProfile {
    myProfile { ${RESP} data { ${USER_F} } }
  }
`;

export const UPDATE_PROFILE = `
  mutation UpdateProfile($input: UserInput!) {
    updateProfile(input: $input) { ${RESP} data { ${USER_F} } }
  }
`;

export const CHANGE_PASSWORD = `
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input) { ${RESP} }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Analytics
// ---------------------------------------------------------------------------

export const ADMIN_DASHBOARD = `
  query AdminDashboard {
    adminDashboard {
      ${RESP}
      data {
        totalUsers totalGarages totalMechanics totalYards
        totalBookings totalRevenue newUsersThisMonth pendingVerifications
      }
    }
  }
`;

export const GARAGE_ANALYTICS = `
  query GarageAnalytics($garageId: String!) {
    garageAnalytics(garageId: $garageId) {
      ${RESP}
      data { totalBookings totalJobs totalRevenue totalCustomers avgRating }
    }
  }
`;

export const MECHANIC_ANALYTICS = `
  query MechanicAnalytics {
    mechanicAnalytics {
      ${RESP}
      data { totalRequests completedRequests totalEarnings avgRating }
    }
  }
`;

export const YARD_ANALYTICS = `
  query YardAnalytics($yardId: String!) {
    yardAnalytics(yardId: $yardId) {
      ${RESP}
      data { totalVehicles totalSold totalRevenue totalInquiries avgRating }
    }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Users
// ---------------------------------------------------------------------------

export const GET_USERS = `
  query GetUsers($filtering: UserFilteringInput) {
    getUsers(filtering: $filtering) { ${RESP} ${PAGE} data { ${USER_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Garages
// ---------------------------------------------------------------------------

export const GET_GARAGES = `
  query GetGarages($filtering: GarageFilteringInput) {
    getGarages(filtering: $filtering) { ${RESP} ${PAGE} data { ${GARAGE_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Mechanics
// ---------------------------------------------------------------------------

export const GET_MECHANICS = `
  query GetMechanics($filtering: MechanicFilteringInput) {
    getMechanics(filtering: $filtering) { ${RESP} ${PAGE} data { ${MECHANIC_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Yards
// ---------------------------------------------------------------------------

export const GET_YARDS = `
  query GetYards($filtering: YardFilteringInput) {
    getYards(filtering: $filtering) { ${RESP} ${PAGE} data { ${YARD_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Verifications
// ---------------------------------------------------------------------------

export const GET_VERIFICATIONS = `
  query GetVerifications($filtering: VerificationFilteringInput) {
    getVerifications(filtering: $filtering) { ${RESP} ${PAGE} data { ${VERIFICATION_F} } }
  }
`;

export const APPROVE_VERIFICATION = `
  mutation ApproveVerification($uniqueId: String!) {
    approveVerification(uniqueId: $uniqueId) { ${RESP} data { ${VERIFICATION_F} } }
  }
`;

export const REJECT_VERIFICATION = `
  mutation RejectVerification($uniqueId: String!, $reason: String!) {
    rejectVerification(uniqueId: $uniqueId, reason: $reason) { ${RESP} data { ${VERIFICATION_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Subscriptions & Plans
// ---------------------------------------------------------------------------

export const GET_PLANS = `
  query GetPlans {
    getPlans { ${RESP} ${PAGE} data { ${PLAN_F} } }
  }
`;

export const CREATE_PLAN = `
  mutation CreatePlan($input: PlanInput!) {
    createPlan(input: $input) { ${RESP} data { ${PLAN_F} } }
  }
`;

export const GET_SUBSCRIPTIONS = `
  query GetSubscriptions($filtering: SubscriptionFilteringInput) {
    getSubscriptions(filtering: $filtering) { ${RESP} ${PAGE} data { ${SUBSCRIPTION_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Spare Parts
// ---------------------------------------------------------------------------

export const GET_SPARE_PARTS = `
  query GetSpareParts($filtering: SparePartFilteringInput) {
    getSpareParts(filtering: $filtering) { ${RESP} ${PAGE} data { ${SPARE_PART_F} } }
  }
`;

export const CREATE_SPARE_PART = `
  mutation CreateSparePart($input: SparePartInput!) {
    createSparePart(input: $input) { ${RESP} data { ${SPARE_PART_F} } }
  }
`;

export const UPDATE_SPARE_PART = `
  mutation UpdateSparePart($input: SparePartInput!) {
    updateSparePart(input: $input) { ${RESP} data { ${SPARE_PART_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Emergencies
// ---------------------------------------------------------------------------

export const GET_EMERGENCIES = `
  query GetEmergencies($filtering: EmergencyFilteringInput) {
    getEmergencies(filtering: $filtering) { ${RESP} ${PAGE} data { ${EMERGENCY_F} } }
  }
`;

export const UPDATE_EMERGENCY_STATUS = `
  mutation UpdateEmergencyStatus($uniqueId: String!, $status: String!) {
    updateEmergencyStatus(uniqueId: $uniqueId, status: $status) { ${RESP} data { ${EMERGENCY_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Parking
// ---------------------------------------------------------------------------

export const GET_PARKING_SPOTS = `
  query GetParkingSpots($filtering: ParkingFilteringInput) {
    getParkingSpots(filtering: $filtering) { ${RESP} ${PAGE} data { ${PARKING_F} } }
  }
`;

export const CREATE_PARKING_SPOT = `
  mutation CreateParkingSpot($input: ParkingSpotInput!) {
    createParkingSpot(input: $input) { ${RESP} data { ${PARKING_F} } }
  }
`;

export const UPDATE_PARKING_SPOT = `
  mutation UpdateParkingSpot($input: ParkingSpotInput!) {
    updateParkingSpot(input: $input) { ${RESP} data { ${PARKING_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Fuel Stations
// ---------------------------------------------------------------------------

export const GET_FUEL_STATIONS = `
  query GetFuelStations($filtering: FuelStationFilteringInput) {
    getFuelStations(filtering: $filtering) { ${RESP} ${PAGE} data { ${FUEL_STATION_F} } }
  }
`;

export const CREATE_FUEL_STATION = `
  mutation CreateFuelStation($input: FuelStationInput!) {
    createFuelStation(input: $input) { ${RESP} data { ${FUEL_STATION_F} } }
  }
`;

export const UPDATE_FUEL_STATION = `
  mutation UpdateFuelStation($input: FuelStationInput!) {
    updateFuelStation(input: $input) { ${RESP} data { ${FUEL_STATION_F} } }
  }
`;

// ---------------------------------------------------------------------------
// ADMIN – Reviews
// ---------------------------------------------------------------------------

export const GET_REVIEWS = `
  query GetReviews($filtering: ReviewFilteringInput) {
    getReviews(filtering: $filtering) { ${RESP} ${PAGE} data { ${REVIEW_F} } }
  }
`;

export const DELETE_REVIEW = `
  mutation DeleteReview($uniqueId: String!) {
    deleteReview(uniqueId: $uniqueId) { ${RESP} }
  }
`;

// ---------------------------------------------------------------------------
// GARAGE – Queries
// ---------------------------------------------------------------------------

export const MY_GARAGES = `
  query MyGarages {
    myGarages { ${RESP} ${PAGE} data { ${GARAGE_F} } }
  }
`;

export const GET_GARAGE_SERVICES = `
  query GetGarageServices($garageId: String!) {
    getGarageServices(garageId: $garageId) { ${RESP} ${PAGE} data { ${GARAGE_SERVICE_F} } }
  }
`;

export const GET_GARAGE_STAFF = `
  query GetGarageStaff($garageId: String!) {
    getGarageStaff(garageId: $garageId) { ${RESP} ${PAGE} data { ${STAFF_F} } }
  }
`;

export const GET_GARAGE_CUSTOMERS = `
  query GetGarageCustomers($garageId: String!, $filtering: GarageFilteringInput) {
    getGarageCustomers(garageId: $garageId, filtering: $filtering) { ${RESP} ${PAGE} data { ${CUSTOMER_F} } }
  }
`;

export const GET_GARAGE_BRANCHES = `
  query GetGarageBranches($garageId: String!) {
    getGarageBranches(garageId: $garageId) { ${RESP} ${PAGE} data { ${BRANCH_F} } }
  }
`;

// ---------------------------------------------------------------------------
// GARAGE – Mutations
// ---------------------------------------------------------------------------

export const CREATE_GARAGE_SERVICE = `
  mutation CreateGarageService($input: GarageServiceInput!) {
    createGarageService(input: $input) { ${RESP} data { ${GARAGE_SERVICE_F} } }
  }
`;

export const UPDATE_GARAGE_SERVICE = `
  mutation UpdateGarageService($input: GarageServiceInput!) {
    updateGarageService(input: $input) { ${RESP} data { ${GARAGE_SERVICE_F} } }
  }
`;

export const DELETE_GARAGE_SERVICE = `
  mutation DeleteGarageService($uniqueId: String!) {
    deleteGarageService(uniqueId: $uniqueId) { ${RESP} }
  }
`;

export const UPDATE_GARAGE = `
  mutation UpdateGarage($input: GarageInput!) {
    updateGarage(input: $input) { ${RESP} data { ${GARAGE_F} } }
  }
`;

export const CREATE_STAFF = `
  mutation CreateStaff($input: StaffInput!) {
    createStaff(input: $input) { ${RESP} data { ${STAFF_F} } }
  }
`;

export const UPDATE_STAFF = `
  mutation UpdateStaff($input: StaffInput!) {
    updateStaff(input: $input) { ${RESP} data { ${STAFF_F} } }
  }
`;

export const DELETE_STAFF = `
  mutation DeleteStaff($uniqueId: String!) {
    deleteStaff(uniqueId: $uniqueId) { ${RESP} }
  }
`;

export const CREATE_GARAGE_CUSTOMER = `
  mutation CreateGarageCustomer($input: GarageCustomerInput!) {
    createGarageCustomer(input: $input) { ${RESP} data { ${CUSTOMER_F} } }
  }
`;

// ---------------------------------------------------------------------------
// JOBS
// ---------------------------------------------------------------------------

export const GET_GARAGE_JOBS = `
  query GetGarageJobs($garageId: String!, $filtering: JobFilteringInput) {
    getGarageJobs(garageId: $garageId, filtering: $filtering) { ${RESP} ${PAGE} data { ${JOB_F} } }
  }
`;

export const UPDATE_JOB_STATUS = `
  mutation UpdateJobStatus($uniqueId: String!, $status: String!) {
    updateJobStatus(uniqueId: $uniqueId, status: $status) { ${RESP} data { ${JOB_F} } }
  }
`;

// ---------------------------------------------------------------------------
// BOOKINGS
// ---------------------------------------------------------------------------

export const GET_BOOKINGS = `
  query GetBookings($filtering: BookingFilteringInput) {
    getBookings(filtering: $filtering) { ${RESP} ${PAGE} data { ${BOOKING_F} } }
  }
`;

export const MY_BOOKINGS = `
  query MyBookings($filtering: BookingFilteringInput) {
    myBookings(filtering: $filtering) { ${RESP} ${PAGE} data { ${BOOKING_F} } }
  }
`;

export const CANCEL_BOOKING = `
  mutation CancelBooking($uniqueId: String!) {
    cancelBooking(uniqueId: $uniqueId) { ${RESP} data { ${BOOKING_F} } }
  }
`;

// ---------------------------------------------------------------------------
// YARDS
// ---------------------------------------------------------------------------

export const MY_YARDS = `
  query MyYards {
    myYards { ${RESP} ${PAGE} data { ${YARD_F} } }
  }
`;

export const GET_YARD_VEHICLES = `
  query GetYardVehicles($yardId: String!, $filtering: YardVehicleFilteringInput) {
    getYardVehicles(yardId: $yardId, filtering: $filtering) { ${RESP} ${PAGE} data { ${YARD_VEHICLE_F} } }
  }
`;

export const CREATE_YARD_VEHICLE = `
  mutation CreateYardVehicle($input: YardVehicleInput!) {
    createYardVehicle(input: $input) { ${RESP} data { ${YARD_VEHICLE_F} } }
  }
`;

export const UPDATE_YARD_VEHICLE = `
  mutation UpdateYardVehicle($input: YardVehicleInput!) {
    updateYardVehicle(input: $input) { ${RESP} data { ${YARD_VEHICLE_F} } }
  }
`;

export const DELETE_YARD_VEHICLE = `
  mutation DeleteYardVehicle($uniqueId: String!) {
    deleteYardVehicle(uniqueId: $uniqueId) { ${RESP} }
  }
`;

export const GET_BUYER_INQUIRIES = `
  query GetBuyerInquiries($yardId: String!, $filtering: BuyerInquiryFilteringInput) {
    getBuyerInquiries(yardId: $yardId, filtering: $filtering) { ${RESP} ${PAGE} data { ${INQUIRY_F} } }
  }
`;

export const RESPOND_TO_INQUIRY = `
  mutation RespondToInquiry($uniqueId: String!, $response: String!) {
    respondToInquiry(uniqueId: $uniqueId, response: $response) { ${RESP} data { ${INQUIRY_F} } }
  }
`;

export const UPDATE_INQUIRY_STATUS = `
  mutation UpdateInquiryStatus($uniqueId: String!, $status: String!) {
    updateInquiryStatus(uniqueId: $uniqueId, status: $status) { ${RESP} data { ${INQUIRY_F} } }
  }
`;

export const GET_YARD_SALES = `
  query GetYardSales($yardId: String!, $filtering: YardFilteringInput) {
    getYardSales(yardId: $yardId, filtering: $filtering) { ${RESP} ${PAGE} data { ${SALE_F} } }
  }
`;

export const UPDATE_YARD = `
  mutation UpdateYard($input: YardInput!) {
    updateYard(input: $input) { ${RESP} data { ${YARD_F} } }
  }
`;

// ---------------------------------------------------------------------------
// MECHANIC
// ---------------------------------------------------------------------------

export const MY_MECHANIC_PROFILE = `
  query MyMechanicProfile {
    myMechanicProfile { ${RESP} data { ${MECHANIC_F} } }
  }
`;

export const UPDATE_MECHANIC_PROFILE = `
  mutation UpdateMechanicProfile($input: MechanicProfileInput!) {
    updateMechanicProfile(input: $input) { ${RESP} data { ${MECHANIC_F} } }
  }
`;

export const TOGGLE_AVAILABILITY = `
  mutation ToggleAvailability {
    toggleAvailability { ${RESP} data { ${MECHANIC_F} } }
  }
`;

export const MY_SERVICE_REQUESTS = `
  query MyServiceRequests($filtering: ServiceRequestFilteringInput) {
    myServiceRequests(filtering: $filtering) { ${RESP} ${PAGE} data { ${SERVICE_REQUEST_F} } }
  }
`;

export const PENDING_MECHANIC_REQUESTS = `
  query PendingMechanicRequests($filtering: ServiceRequestFilteringInput) {
    pendingMechanicRequests(filtering: $filtering) { ${RESP} ${PAGE} data { ${SERVICE_REQUEST_F} } }
  }
`;

export const ACCEPT_SERVICE_REQUEST = `
  mutation AcceptServiceRequest($uniqueId: String!) {
    acceptServiceRequest(uniqueId: $uniqueId) { ${RESP} data { ${SERVICE_REQUEST_F} } }
  }
`;

export const DECLINE_SERVICE_REQUEST = `
  mutation DeclineServiceRequest($uniqueId: String!) {
    declineServiceRequest(uniqueId: $uniqueId) { ${RESP} data { ${SERVICE_REQUEST_F} } }
  }
`;

export const COMPLETE_SERVICE_REQUEST = `
  mutation CompleteServiceRequest($uniqueId: String!) {
    completeServiceRequest(uniqueId: $uniqueId) { ${RESP} data { ${SERVICE_REQUEST_F} } }
  }
`;

// ---------------------------------------------------------------------------
// OWNER – Vehicles
// ---------------------------------------------------------------------------

export const MY_VEHICLES = `
  query MyVehicles($filtering: VehicleFilteringInput) {
    myVehicles(filtering: $filtering) { ${RESP} ${PAGE} data { ${VEHICLE_F} } }
  }
`;

export const CREATE_VEHICLE = `
  mutation CreateVehicle($input: VehicleInput!) {
    createVehicle(input: $input) { ${RESP} data { ${VEHICLE_F} } }
  }
`;

export const UPDATE_VEHICLE = `
  mutation UpdateVehicle($input: VehicleInput!) {
    updateVehicle(input: $input) { ${RESP} data { ${VEHICLE_F} } }
  }
`;

export const DELETE_VEHICLE = `
  mutation DeleteVehicle($uniqueId: String!) {
    deleteVehicle(uniqueId: $uniqueId) { ${RESP} }
  }
`;

// ---------------------------------------------------------------------------
// OWNER – Maintenance
// ---------------------------------------------------------------------------

export const GET_VEHICLE_MAINTENANCE = `
  query GetVehicleMaintenance($vehicleId: String!, $filtering: MaintenanceFilteringInput) {
    getVehicleMaintenance(vehicleId: $vehicleId, filtering: $filtering) { ${RESP} ${PAGE} data { ${MAINTENANCE_F} } }
  }
`;

export const GET_MAINTENANCE_ALERTS = `
  query GetMaintenanceAlerts($vehicleId: String!) {
    getMaintenanceAlerts(vehicleId: $vehicleId) { ${RESP} ${PAGE} data { ${MAINTENANCE_F} } }
  }
`;

export const COMPLETE_MAINTENANCE = `
  mutation CompleteMaintenance($uniqueId: String!) {
    completeMaintenance(uniqueId: $uniqueId) { ${RESP} data { ${MAINTENANCE_F} } }
  }
`;

// ---------------------------------------------------------------------------
// OWNER – Fuel Logs
// ---------------------------------------------------------------------------

export const GET_VEHICLE_FUEL_LOGS = `
  query GetVehicleFuelLogs($vehicleId: String!, $filtering: FuelLogFilteringInput) {
    getVehicleFuelLogs(vehicleId: $vehicleId, filtering: $filtering) { ${RESP} ${PAGE} data { ${FUEL_LOG_F} } }
  }
`;

export const GET_FUEL_STATS = `
  query GetFuelStats($vehicleId: String!) {
    getFuelStats(vehicleId: $vehicleId) {
      ${RESP}
      data { totalLiters totalCost avgCostPerLiter avgConsumption logCount }
    }
  }
`;

export const CREATE_FUEL_LOG = `
  mutation CreateFuelLog($input: FuelLogInput!) {
    createFuelLog(input: $input) { ${RESP} data { ${FUEL_LOG_F} } }
  }
`;

// ---------------------------------------------------------------------------
// OWNER – Notifications
// ---------------------------------------------------------------------------

export const MY_NOTIFICATIONS = `
  query MyNotifications($filtering: NotificationFilteringInput) {
    myNotifications(filtering: $filtering) { ${RESP} ${PAGE} data { ${NOTIFICATION_F} } }
  }
`;

export const MARK_ALL_READ = `
  mutation MarkAllRead {
    markAllRead { ${RESP} }
  }
`;

export const MARK_READ = `
  mutation MarkRead($uniqueId: String!) {
    markRead(uniqueId: $uniqueId) { ${RESP} }
  }
`;

// ---------------------------------------------------------------------------
// OWNER – Verification
// ---------------------------------------------------------------------------

export const MY_VERIFICATIONS = `
  query MyVerifications($filtering: VerificationFilteringInput) {
    myVerifications(filtering: $filtering) { ${RESP} ${PAGE} data { ${VERIFICATION_F} } }
  }
`;

export const SUBMIT_VERIFICATION = `
  mutation SubmitVerification($input: VerificationRequestInput!) {
    submitVerification(input: $input) { ${RESP} data { ${VERIFICATION_F} } }
  }
`;

// ---------------------------------------------------------------------------
// SERVICE HISTORY
// ---------------------------------------------------------------------------

export const GET_VEHICLE_SERVICE_HISTORY = `
  query GetVehicleServiceHistory($vehicleId: String!, $filtering: ServiceRecordFilteringInput) {
    getVehicleServiceHistory(vehicleId: $vehicleId, filtering: $filtering) {
      ${RESP} ${PAGE}
      data {
        uniqueId serviceName serviceNameEn category description cost
        mileageAtService serviceDate receiptUrl createdAt
        vehicle { uniqueId make model }
        garage { uniqueId name }
      }
    }
  }
`;
