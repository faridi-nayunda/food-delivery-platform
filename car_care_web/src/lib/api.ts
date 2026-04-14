import { graphqlRequest, uploadFile as gqlUploadFile } from "./graphql-client";
import * as ops from "./graphql-operations";
import {
  ApiRequestError,
  unwrapSingle,
  unwrapList,
  unwrapMutation,
  unwrapVoid,
  transformUser,
  transformGarage,
  transformVehicle,
  transformBooking,
  transformJob,
  transformMechanic,
  transformServiceRequest,
  transformYard,
  transformYardVehicle,
  transformEmergency,
  transformNotification,
  transformReview,
  transformVerification,
  transformParkingSpot,
  transformSparePart,
  transformFuelStation,
  transformPlan,
  transformSubscription,
  transformFuelLog,
  transformMaintenance,
  transformGarageService,
  transformStaff,
  transformCustomer,
  transformInquiry,
  transformSale,
  transformServiceRecord,
} from "./transforms";

export { ApiRequestError };

// ---------------------------------------------------------------------------
// Helper: build filtering variables from page params
// ---------------------------------------------------------------------------

function buildFiltering(params?: Record<string, string | number | undefined>) {
  if (!params) return undefined;
  const f: Record<string, unknown> = {};
  if (params.page) f.pageNumber = Number(params.page);
  if (params.limit) f.pageSize = Number(params.limit);
  if (params.search) f.searchTerm = String(params.search);
  if (params.role) f.profileType = String(params.role);
  if (params.status) f.status = String(params.status);
  if (params.garageId) f.garageId = String(params.garageId);
  if (params.vehicleId) f.vehicleId = String(params.vehicleId);
  if (params.userId) f.userId = String(params.userId);
  if (params.urgency) f.urgency = String(params.urgency);
  if (params.isActive !== undefined)
    f.isActive = String(params.isActive) === "true";
  return Object.keys(f).length > 0 ? f : undefined;
}

// ---------------------------------------------------------------------------
// API Facade
// ---------------------------------------------------------------------------

export const api = {
  // =========================================================================
  // AUTH
  // =========================================================================
  auth: {
    async getMe() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_PROFILE);
      return unwrapSingle(result, "myProfile", transformUser);
    },

    async updateProfile(data: {
      name?: string;
      email?: string;
      language?: string;
      firstName?: string;
      lastName?: string;
    }) {
      const input: Record<string, unknown> = {};
      if (data.firstName) input.firstName = data.firstName;
      if (data.lastName) input.lastName = data.lastName;
      if (data.name) {
        const parts = data.name.split(" ");
        input.firstName = parts[0] || "";
        input.lastName = parts.slice(1).join(" ") || "";
      }
      if (data.email) input.email = data.email;
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_PROFILE,
        { input },
      );
      return unwrapMutation(result, "updateProfile", transformUser);
    },

    async changePassword(oldPassword: string, newPassword: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CHANGE_PASSWORD,
        { input: { oldPassword, newPassword } },
      );
      unwrapVoid(result, "changePassword");
    },
  },

  // =========================================================================
  // ADMIN
  // =========================================================================
  admin: {
    async getDashboard() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.ADMIN_DASHBOARD);
      return unwrapSingle(result, "adminDashboard");
    },

    async getUsers(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_USERS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getUsers", transformUser);
    },

    async getGarages(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_GARAGES, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getGarages", transformGarage);
    },

    async getMechanics(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_MECHANICS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getMechanics", transformMechanic);
    },

    async getYards(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_YARDS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getYards", transformYard);
    },

    async getVerifications(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_VERIFICATIONS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getVerifications", transformVerification);
    },

    async approveVerification(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.APPROVE_VERIFICATION,
        { uniqueId: id },
      );
      return unwrapMutation(result, "approveVerification", transformVerification);
    },

    async rejectVerification(id: string, reason: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.REJECT_VERIFICATION,
        { uniqueId: id, reason },
      );
      return unwrapMutation(result, "rejectVerification", transformVerification);
    },

    async getPlans() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_PLANS);
      return unwrapList(result, "getPlans", transformPlan);
    },

    async createPlan(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.CREATE_PLAN, {
        input: data,
      });
      return unwrapMutation(result, "createPlan", transformPlan);
    },

    async getSubscriptions(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_SUBSCRIPTIONS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getSubscriptions", transformSubscription);
    },

    async getSpareParts(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_SPARE_PARTS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getSpareParts", transformSparePart);
    },

    async createSparePart(data: Record<string, unknown>) {
      const input: Record<string, unknown> = {
        name: data.name,
        nameEn: data.partNumber || data.nameEn || "",
        price: data.price,
        brand: data.brand || "",
        description: data.description || "",
        inStock: (data.quantity as number) > 0,
      };
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_SPARE_PART,
        { input },
      );
      return unwrapMutation(result, "createSparePart", transformSparePart);
    },

    async updateSparePart(id: string, data: Record<string, unknown>) {
      const input: Record<string, unknown> = {
        uniqueId: id,
        ...data,
      };
      if (data.partNumber) input.nameEn = data.partNumber;
      if (data.quantity !== undefined) input.inStock = (data.quantity as number) > 0;
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_SPARE_PART,
        { input },
      );
      return unwrapMutation(result, "updateSparePart", transformSparePart);
    },

    async getEmergencies(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_EMERGENCIES, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getEmergencies", transformEmergency);
    },

    async updateEmergencyStatus(id: string, status: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_EMERGENCY_STATUS,
        { uniqueId: id, status },
      );
      return unwrapMutation(result, "updateEmergencyStatus", transformEmergency);
    },

    async getParkingSpots(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_PARKING_SPOTS,
        { filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getParkingSpots", transformParkingSpot);
    },

    async createParkingSpot(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_PARKING_SPOT,
        { input: data },
      );
      return unwrapMutation(result, "createParkingSpot", transformParkingSpot);
    },

    async updateParkingSpot(id: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_PARKING_SPOT,
        { input: { uniqueId: id, ...data } },
      );
      return unwrapMutation(result, "updateParkingSpot", transformParkingSpot);
    },

    async getFuelStations(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_FUEL_STATIONS,
        { filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getFuelStations", transformFuelStation);
    },

    async createFuelStation(data: Record<string, unknown>) {
      const fuelTypes = (data.fuelTypes as string[]) || [];
      const input = {
        name: data.name,
        address: data.address,
        city: data.city || "",
        phone: data.phone || "",
        brand: data.brand || "",
        hasPetrol: fuelTypes.includes("PETROL"),
        hasDiesel: fuelTypes.includes("DIESEL"),
        hasEv: fuelTypes.includes("EV"),
        pricePerLiter: data.pricePerLiter || 0,
      };
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_FUEL_STATION,
        { input },
      );
      return unwrapMutation(result, "createFuelStation", transformFuelStation);
    },

    async updateFuelStation(id: string, data: Record<string, unknown>) {
      const fuelTypes = (data.fuelTypes as string[]) || [];
      const input: Record<string, unknown> = {
        uniqueId: id,
        name: data.name,
        address: data.address,
        phone: data.phone || "",
      };
      if (fuelTypes.length > 0) {
        input.hasPetrol = fuelTypes.includes("PETROL");
        input.hasDiesel = fuelTypes.includes("DIESEL");
        input.hasEv = fuelTypes.includes("EV");
      }
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_FUEL_STATION,
        { input },
      );
      return unwrapMutation(result, "updateFuelStation", transformFuelStation);
    },

    async getReviews(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_REVIEWS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getReviews", transformReview);
    },

    async deleteReview(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.DELETE_REVIEW, {
        uniqueId: id,
      });
      unwrapVoid(result, "deleteReview");
    },

    async getRevenue() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.ADMIN_DASHBOARD);
      return unwrapSingle(result, "adminDashboard");
    },
  },

  // =========================================================================
  // GARAGES
  // =========================================================================
  garages: {
    async getMyGarages() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_GARAGES);
      return unwrapList(result, "myGarages", transformGarage);
    },

    async getDashboard(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GARAGE_ANALYTICS, {
        garageId,
      });
      const analytics = unwrapSingle(result, "garageAnalytics");
      const d = (analytics.data as Record<string, unknown>) || {};
      return {
        data: {
          todayBookings: Number(d.totalBookings) || 0,
          activeJobs: Number(d.totalJobs) || 0,
          monthlyRevenue: Number(d.totalRevenue) || 0,
          totalCustomers: Number(d.totalCustomers) || 0,
        },
      };
    },

    async getServices(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_GARAGE_SERVICES,
        { garageId },
      );
      return unwrapList(result, "getGarageServices", transformGarageService);
    },

    async createService(garageId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_GARAGE_SERVICE,
        { input: { garageId, ...data } },
      );
      return unwrapMutation(result, "createGarageService", transformGarageService);
    },

    async updateService(
      garageId: string,
      serviceId: string,
      data: Record<string, unknown>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_GARAGE_SERVICE,
        { input: { uniqueId: serviceId, garageId, ...data } },
      );
      return unwrapMutation(result, "updateGarageService", transformGarageService);
    },

    async deleteService(serviceId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.DELETE_GARAGE_SERVICE,
        { uniqueId: serviceId },
      );
      unwrapVoid(result, "deleteGarageService");
    },

    async getStaff(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_GARAGE_STAFF,
        { garageId },
      );
      return unwrapList(result, "getGarageStaff", transformStaff);
    },

    async createStaff(garageId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.CREATE_STAFF, {
        input: { garageId, ...data },
      });
      return unwrapMutation(result, "createStaff", transformStaff);
    },

    async updateStaff(
      garageId: string,
      staffId: string,
      data: Record<string, unknown>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.UPDATE_STAFF, {
        input: { uniqueId: staffId, garageId, ...data },
      });
      return unwrapMutation(result, "updateStaff", transformStaff);
    },

    async deleteStaff(staffId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.DELETE_STAFF, {
        uniqueId: staffId,
      });
      unwrapVoid(result, "deleteStaff");
    },

    async getCustomers(
      garageId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_GARAGE_CUSTOMERS,
        { garageId, filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getGarageCustomers", transformCustomer);
    },

    async createCustomer(garageId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_GARAGE_CUSTOMER,
        { input: { garageId, ...data } },
      );
      return unwrapMutation(result, "createGarageCustomer", transformCustomer);
    },

    async getJobs(
      garageId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_GARAGE_JOBS, {
        garageId,
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getGarageJobs", transformJob);
    },

    async getActiveJobs(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_GARAGE_JOBS, {
        garageId,
        filtering: { status: "IN_PROGRESS" },
      });
      return unwrapList(result, "getGarageJobs", transformJob);
    },

    async updateJobStatus(jobId: string, status: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_JOB_STATUS,
        { uniqueId: jobId, status },
      );
      return unwrapMutation(result, "updateJobStatus", transformJob);
    },

    async getBookings(
      garageId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const filtering: Record<string, unknown> = { garageId };
      if (params?.limit) filtering.pageSize = Number(params.limit);
      if (params?.page) filtering.pageNumber = Number(params.page);
      if (params?.status) filtering.status = String(params.status);
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_BOOKINGS, {
        filtering,
      });
      return unwrapList(result, "getBookings", transformBooking);
    },

    async updateGarage(garageId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.UPDATE_GARAGE, {
        input: { uniqueId: garageId, ...data },
      });
      return unwrapMutation(result, "updateGarage", transformGarage);
    },

    async getAnalytics(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GARAGE_ANALYTICS, {
        garageId,
      });
      return unwrapSingle(result, "garageAnalytics");
    },

    async getBranches(garageId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_GARAGE_BRANCHES,
        { garageId },
      );
      return unwrapList(result, "getGarageBranches");
    },
  },

  // =========================================================================
  // YARDS
  // =========================================================================
  yards: {
    async getMyYards() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_YARDS);
      return unwrapList(result, "myYards", transformYard);
    },

    async getDashboard(yardId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.YARD_ANALYTICS, {
        yardId,
      });
      return unwrapSingle(result, "yardAnalytics");
    },

    async getVehicles(
      yardId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_YARD_VEHICLES,
        { yardId, filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getYardVehicles", transformYardVehicle);
    },

    async createVehicle(yardId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_YARD_VEHICLE,
        { input: { yardId, ...data } },
      );
      return unwrapMutation(result, "createYardVehicle", transformYardVehicle);
    },

    async updateVehicle(
      yardId: string,
      vehicleId: string,
      data: Record<string, unknown>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_YARD_VEHICLE,
        { input: { uniqueId: vehicleId, yardId, ...data } },
      );
      return unwrapMutation(result, "updateYardVehicle", transformYardVehicle);
    },

    async deleteVehicle(vehicleId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.DELETE_YARD_VEHICLE,
        { uniqueId: vehicleId },
      );
      unwrapVoid(result, "deleteYardVehicle");
    },

    async getInquiries(
      yardId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_BUYER_INQUIRIES,
        { yardId, filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getBuyerInquiries", transformInquiry);
    },

    async respondToInquiry(inquiryId: string, response: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.RESPOND_TO_INQUIRY,
        { uniqueId: inquiryId, response },
      );
      return unwrapMutation(result, "respondToInquiry", transformInquiry);
    },

    async updateInquiryStatus(inquiryId: string, status: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_INQUIRY_STATUS,
        { uniqueId: inquiryId, status },
      );
      return unwrapMutation(result, "updateInquiryStatus", transformInquiry);
    },

    async getSales(
      yardId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_YARD_SALES, {
        yardId,
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "getYardSales", transformSale);
    },

    async updateYard(yardId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.UPDATE_YARD, {
        input: { uniqueId: yardId, ...data },
      });
      return unwrapMutation(result, "updateYard", transformYard);
    },

    async getAnalytics(yardId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.YARD_ANALYTICS, {
        yardId,
      });
      return unwrapSingle(result, "yardAnalytics");
    },

    async getParkingSpaces(yardId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_PARKING_SPOTS,
        { filtering: { yardId } },
      );
      return unwrapList(result, "getParkingSpots", transformParkingSpot);
    },

    async createParkingSpace(yardId: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.CREATE_PARKING_SPOT,
        { input: { yardId, ...data } },
      );
      return unwrapMutation(result, "createParkingSpot", transformParkingSpot);
    },
  },

  // =========================================================================
  // MECHANIC
  // =========================================================================
  mechanic: {
    async getDashboard() {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.MECHANIC_ANALYTICS,
      );
      return unwrapSingle(result, "mechanicAnalytics");
    },

    async getServiceRequests(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.MY_SERVICE_REQUESTS,
        { filtering: buildFiltering(params) },
      );
      return unwrapList(result, "myServiceRequests", transformServiceRequest);
    },

    async getPendingRequests(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.PENDING_MECHANIC_REQUESTS,
        { filtering: buildFiltering(params) },
      );
      return unwrapList(result, "pendingMechanicRequests", transformServiceRequest);
    },

    async acceptRequest(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.ACCEPT_SERVICE_REQUEST,
        { uniqueId: id },
      );
      return unwrapMutation(result, "acceptServiceRequest", transformServiceRequest);
    },

    async declineRequest(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.DECLINE_SERVICE_REQUEST,
        { uniqueId: id },
      );
      return unwrapMutation(result, "declineServiceRequest", transformServiceRequest);
    },

    async completeRequest(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.COMPLETE_SERVICE_REQUEST,
        { uniqueId: id },
      );
      return unwrapMutation(result, "completeServiceRequest", transformServiceRequest);
    },

    async getProfile() {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.MY_MECHANIC_PROFILE,
      );
      return unwrapSingle(result, "myMechanicProfile", transformMechanic);
    },

    async updateProfile(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.UPDATE_MECHANIC_PROFILE,
        { input: data },
      );
      return unwrapMutation(result, "updateMechanicProfile", transformMechanic);
    },

    async toggleAvailability() {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.TOGGLE_AVAILABILITY,
      );
      return unwrapMutation(result, "toggleAvailability", transformMechanic);
    },
  },

  // =========================================================================
  // OWNER
  // =========================================================================
  owner: {
    async getVehicles() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_VEHICLES, {});
      return unwrapList(result, "myVehicles", transformVehicle);
    },

    async createVehicle(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.CREATE_VEHICLE, {
        input: data,
      });
      return unwrapMutation(result, "createVehicle", transformVehicle);
    },

    async updateVehicle(id: string, data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.UPDATE_VEHICLE, {
        input: { uniqueId: id, ...data },
      });
      return unwrapMutation(result, "updateVehicle", transformVehicle);
    },

    async deleteVehicle(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.DELETE_VEHICLE, {
        uniqueId: id,
      });
      unwrapVoid(result, "deleteVehicle");
    },

    async getBookings(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_BOOKINGS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "myBookings", transformBooking);
    },

    async cancelBooking(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.CANCEL_BOOKING, {
        uniqueId: id,
      });
      return unwrapMutation(result, "cancelBooking", transformBooking);
    },

    async getMaintenanceSchedules(vehicleId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_VEHICLE_MAINTENANCE,
        { vehicleId },
      );
      return unwrapList(result, "getVehicleMaintenance", transformMaintenance);
    },

    async getMaintenanceAlerts(vehicleId?: string) {
      if (!vehicleId) {
        const vehicles = await api.owner.getVehicles();
        if (vehicles.data.length === 0) return { data: [], meta: { total: 0 } };
        vehicleId = vehicles.data[0].id;
      }
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_MAINTENANCE_ALERTS,
        { vehicleId },
      );
      return unwrapList(result, "getMaintenanceAlerts", transformMaintenance);
    },

    async completeMaintenance(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.COMPLETE_MAINTENANCE,
        { uniqueId: id },
      );
      return unwrapMutation(result, "completeMaintenance", transformMaintenance);
    },

    async getMyVerifications() {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.MY_VERIFICATIONS,
        {},
      );
      return unwrapList(result, "myVerifications", transformVerification);
    },

    async submitVerification(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.SUBMIT_VERIFICATION,
        { input: data },
      );
      return unwrapMutation(result, "submitVerification", transformVerification);
    },

    async getNotifications(params?: Record<string, string | number | undefined>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MY_NOTIFICATIONS, {
        filtering: buildFiltering(params),
      });
      return unwrapList(result, "myNotifications", transformNotification);
    },

    async markAllRead() {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MARK_ALL_READ);
      unwrapVoid(result, "markAllRead");
    },

    async markRead(id: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.MARK_READ, {
        uniqueId: id,
      });
      unwrapVoid(result, "markRead");
    },

    async getFuelLogs(
      vehicleId: string,
      params?: Record<string, string | number | undefined>,
    ) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_VEHICLE_FUEL_LOGS,
        { vehicleId, filtering: buildFiltering(params) },
      );
      return unwrapList(result, "getVehicleFuelLogs", transformFuelLog);
    },

    async getFuelStats(vehicleId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.GET_FUEL_STATS, {
        vehicleId,
      });
      return unwrapSingle(result, "getFuelStats");
    },

    async createFuelLog(data: Record<string, unknown>) {
      const result = await graphqlRequest<Record<string, unknown>>(ops.CREATE_FUEL_LOG, {
        input: data,
      });
      return unwrapMutation(result, "createFuelLog", transformFuelLog);
    },

    async getServiceHistory(vehicleId: string) {
      const result = await graphqlRequest<Record<string, unknown>>(
        ops.GET_VEHICLE_SERVICE_HISTORY,
        { vehicleId },
      );
      return unwrapList(result, "getVehicleServiceHistory", transformServiceRecord);
    },
  },

  // =========================================================================
  // UPLOADS
  // =========================================================================
  uploads: {
    async uploadImage(file: File) {
      return gqlUploadFile("images", file);
    },

    async uploadDocument(file: File) {
      return gqlUploadFile("documents", file);
    },
  },
};
