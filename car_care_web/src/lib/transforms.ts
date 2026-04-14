// ---------------------------------------------------------------------------
// Types for Strawberry GraphQL envelope
// ---------------------------------------------------------------------------

interface StrawberryResponse {
  id: string;
  status: boolean;
  code: string;
  message: string;
}

interface StrawberryPage {
  totalElements: number;
  currentPageNumber: number;
  numberOfPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface SingleEnvelope<T> {
  response: StrawberryResponse;
  data: T | null;
}

interface ListEnvelope<T> {
  response: StrawberryResponse;
  page: StrawberryPage | null;
  data: T[] | null;
}

// ---------------------------------------------------------------------------
// Error helper
// ---------------------------------------------------------------------------

export class ApiRequestError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = statusCode;
  }
}

function checkResponse(resp: StrawberryResponse | undefined) {
  if (resp && !resp.status) {
    throw new ApiRequestError(resp.message || "Operation failed", 400);
  }
}

// ---------------------------------------------------------------------------
// Unwrap helpers
// ---------------------------------------------------------------------------

export function unwrapSingle<Raw, Out = Raw>(
  result: Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  queryName: string,
  transform?: (raw: Raw) => Out,
): { data: Out } {
  const envelope = result[queryName] as SingleEnvelope<Raw>;
  if (!envelope) throw new ApiRequestError(`Missing response for ${queryName}`, 500);
  checkResponse(envelope.response);
  const raw = envelope.data;
  if (raw === null || raw === undefined) {
    return { data: null as unknown as Out };
  }
  const out = transform ? transform(raw) : (raw as unknown as Out);
  return { data: out };
}

export function unwrapList<Raw, Out = Raw>(
  result: Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  queryName: string,
  transform?: (raw: Raw) => Out,
): { data: Out[]; meta: { total: number } } {
  const envelope = result[queryName] as ListEnvelope<Raw>;
  if (!envelope) throw new ApiRequestError(`Missing response for ${queryName}`, 500);
  checkResponse(envelope.response);
  const rawList = envelope.data || [];
  const data = transform ? rawList.map(transform) : (rawList as unknown as Out[]);
  const total = envelope.page?.totalElements ?? data.length;
  return { data, meta: { total } };
}

export function unwrapMutation<Raw, Out = Raw>(
  result: Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  mutationName: string,
  transform?: (raw: Raw) => Out,
): { data: Out } {
  return unwrapSingle(result, mutationName, transform);
}

export function unwrapVoid(
  result: Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  mutationName: string,
): void {
  const envelope = result[mutationName] as SingleEnvelope<unknown>;
  if (!envelope) throw new ApiRequestError(`Missing response for ${mutationName}`, 500);
  checkResponse(envelope.response);
}

// ---------------------------------------------------------------------------
// Entity transformers
// ---------------------------------------------------------------------------

/* eslint-disable @typescript-eslint/no-explicit-any */

export function transformUser(raw: any) {
  return {
    id: raw.uniqueId,
    name: [raw.firstName, raw.lastName].filter(Boolean).join(" ") || null,
    email: raw.email || "",
    phone: raw.email || "", // pages that show "phone" column will show email
    role: raw.profileType || "",
    isVerified: raw.isVerified ?? false,
    isActive: raw.isActive ?? true,
    photo: raw.photo || null,
    createdAt: raw.createdAt || "",
  };
}

export function transformGarage(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    description: raw.description || "",
    address: raw.address || "",
    city: raw.city || "",
    region: raw.region || "",
    phone: raw.phone || "",
    email: raw.email || "",
    garageType: raw.garageType || "",
    status: raw.status || "",
    logoUrl: raw.logoUrl || null,
    coverImageUrl: raw.coverImageUrl || null,
    latitude: raw.latitude,
    longitude: raw.longitude,
    isVerified: raw.isVerified ?? false,
    rating: raw.rating || 0,
    ownerName: raw.owner
      ? [raw.owner.firstName, raw.owner.lastName].filter(Boolean).join(" ")
      : "",
    type: raw.garageType,
    servicesCount: 0,
    openingHours: raw.openingHours || '',
    services: raw.services || [],
    createdAt: raw.createdAt || "",
  };
}

export function transformVehicle(raw: any) {
  return {
    id: raw.uniqueId,
    make: raw.make || "",
    model: raw.model || "",
    year: raw.year || 0,
    plateNumber: raw.plateNumber || "",
    mileage: raw.mileage || 0,
    fuelType: raw.fuelType || "",
    color: raw.color || "",
    engineSize: raw.engineSize || "",
    transmission: raw.transmission || "",
    imageUrl: raw.imageUrl || null,
    status: raw.status || "ACTIVE",
    maintenanceAlerts: 0,
    lastServiceDate: '',
    totalFuelSpent: 0,
    healthScore: 100,
    createdAt: raw.createdAt || "",
  };
}

export function transformBooking(raw: any) {
  return {
    id: raw.uniqueId,
    customerName: raw.user
      ? [raw.user.firstName, raw.user.lastName].filter(Boolean).join(" ")
      : "",
    serviceName: raw.service?.name || "",
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    garageName: raw.garage?.name || "",
    date: raw.date || "",
    timeSlot: raw.timeSlot || "",
    status: raw.status || "",
    notes: raw.notes || "",
    amount: raw.totalAmount || 0,
    totalAmount: raw.totalAmount || 0,
    vehicleInfo: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    scheduledDate: raw.date || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformJob(raw: any) {
  return {
    id: raw.uniqueId,
    vehicleMake: raw.vehicle?.make || "",
    vehicleModel: raw.vehicle?.model || "",
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    serviceName: raw.description || "",
    mechanicName: raw.mechanic?.user
      ? [raw.mechanic.user.firstName, raw.mechanic.user.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    garageName: raw.garage?.name || "",
    status: raw.status || "",
    amount: raw.amount || 0,
    description: raw.description || "",
    notes: raw.notes || "",
    createdAt: raw.createdAt || "",
  };
}

export function transformMechanic(raw: any) {
  const user = raw.user || {};
  return {
    id: raw.uniqueId,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "",
    email: user.email || "",
    phone: user.email || "",
    bio: raw.bio || "",
    experienceYears: raw.experienceYears || 0,
    specialties: raw.specialties || [],
    serviceRegions: raw.serviceRegions || [],
    hasWorkshop: raw.hasWorkshop ?? false,
    workshopAddress: raw.workshopAddress || "",
    comesToHome: raw.comesToHome ?? false,
    hourlyRate: raw.hourlyRate || 0,
    coverImageUrl: raw.coverImageUrl || null,
    isAvailable: raw.isAvailable ?? true,
    isVerified: raw.isVerified ?? false,
    rating: raw.rating || 0,
    latitude: raw.latitude,
    longitude: raw.longitude,
    user: { id: raw.uniqueId, name: [user.firstName, user.lastName].filter(Boolean).join(' ') || null, phone: user.email || '', email: user.email || '' },
    createdAt: raw.createdAt || "",
  };
}

export function transformServiceRequest(raw: any) {
  return {
    id: raw.uniqueId,
    requesterName: raw.requester
      ? [raw.requester.firstName, raw.requester.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    mechanicName: raw.mechanic?.user
      ? [raw.mechanic.user.firstName, raw.mechanic.user.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    description: raw.description || "",
    location: raw.location || "",
    urgency: raw.urgency || "MEDIUM",
    status: raw.status || "",
    scheduledDate: raw.scheduledDate || "",
    estimatedCost: raw.estimatedCost || 0,
    notes: raw.notes || "",
    serviceName: raw.description || '',
    customerName: raw.requester
      ? [raw.requester.firstName, raw.requester.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    customerPhone: '',
    vehicleInfo: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    amount: raw.estimatedCost || 0,
    requestedDate: raw.scheduledDate || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformYard(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    description: raw.description || "",
    address: raw.address || "",
    city: raw.city || "",
    region: raw.region || "",
    phone: raw.phone || "",
    email: raw.email || "",
    logoUrl: raw.logoUrl || null,
    coverImageUrl: raw.coverImageUrl || null,
    status: raw.status || "",
    isVerified: raw.isVerified ?? false,
    latitude: raw.latitude,
    longitude: raw.longitude,
    ownerName: raw.owner
      ? [raw.owner.firstName, raw.owner.lastName].filter(Boolean).join(" ")
      : "",
    vehicleCount: raw.vehicleCount || 0,
    createdAt: raw.createdAt || "",
  };
}

export function transformYardVehicle(raw: any) {
  return {
    id: raw.uniqueId,
    make: raw.make || "",
    model: raw.model || "",
    year: raw.year || 0,
    plateNumber: raw.plateNumber || "",
    price: raw.price || 0,
    mileage: raw.mileage || 0,
    fuelType: raw.fuelType || "",
    transmission: raw.transmission || "",
    color: raw.color || "",
    engineSize: raw.engineSize || "",
    description: raw.description || "",
    status: raw.status || "",
    imageUrls: raw.imageUrls || [],
    createdAt: raw.createdAt || "",
  };
}

export function transformEmergency(raw: any) {
  return {
    id: raw.uniqueId,
    userName: raw.user
      ? [raw.user.firstName, raw.user.lastName].filter(Boolean).join(" ")
      : "",
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    emergencyType: raw.emergencyType || "",
    description: raw.description || "",
    address: raw.address || "",
    latitude: raw.latitude,
    longitude: raw.longitude,
    status: raw.status || "",
    user: raw.user
      ? { name: [raw.user.firstName, raw.user.lastName].filter(Boolean).join(' ') || null, phone: raw.user.email || '' }
      : { name: null, phone: '' },
    type: raw.emergencyType,
    location: raw.address,
    createdAt: raw.createdAt || "",
  };
}

export function transformNotification(raw: any) {
  return {
    id: raw.uniqueId,
    title: raw.title || "",
    message: raw.message || "",
    type: raw.notificationType || "",
    notificationType: raw.notificationType || "",
    isRead: raw.isRead ?? false,
    createdAt: raw.createdAt || "",
  };
}

export function transformReview(raw: any) {
  return {
    id: raw.uniqueId,
    userName: raw.user
      ? [raw.user.firstName, raw.user.lastName].filter(Boolean).join(" ")
      : "",
    garageName: raw.garage?.name || "",
    mechanicName: raw.mechanic?.user
      ? [raw.mechanic.user.firstName, raw.mechanic.user.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    yardName: raw.yard?.name || "",
    rating: raw.rating || 0,
    comment: raw.comment || "",
    user: raw.user
      ? { name: [raw.user.firstName, raw.user.lastName].filter(Boolean).join(' ') || null, phone: raw.user.email || '' }
      : { name: null, phone: '' },
    targetType: raw.garage ? 'GARAGE' : raw.mechanic ? 'MECHANIC' : raw.yard ? 'YARD' : '',
    targetName: raw.garage?.name || (raw.mechanic?.user ? [raw.mechanic.user.firstName, raw.mechanic.user.lastName].filter(Boolean).join(' ') : '') || raw.yard?.name || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformVerification(raw: any) {
  return {
    id: raw.uniqueId,
    requesterName: raw.requester
      ? [raw.requester.firstName, raw.requester.lastName]
          .filter(Boolean)
          .join(" ")
      : "",
    entityType: raw.entityType || "",
    entityId: raw.entityId || "",
    documentUrls: raw.documentUrls || [],
    status: raw.status || "",
    reason: raw.reason || "",
    type: raw.entityType,
    documents: raw.documentUrls || [],
    createdAt: raw.createdAt || "",
  };
}

export function transformParkingSpot(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    address: raw.address || "",
    city: raw.city || "",
    latitude: raw.latitude,
    longitude: raw.longitude,
    capacity: raw.capacity || 0,
    availableSpots: raw.availableSpots || 0,
    pricePerHour: raw.pricePerHour || 0,
    parkingType: raw.parkingType || "",
    isActive: raw.isActive ?? true,
    occupied: (raw.capacity || 0) - (raw.availableSpots || 0),
    pricePerDay: (raw.pricePerHour || 0) * 24,
    description: raw.description || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformSparePart(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    nameEn: raw.nameEn || "",
    description: raw.description || "",
    price: raw.price || 0,
    brand: raw.brand || "",
    compatibility: raw.compatibility || "",
    imageUrl: raw.imageUrl || null,
    inStock: raw.inStock ?? true,
    category: raw.category?.name || "",
    categoryId: raw.category?.uniqueId || "",
    partNumber: raw.nameEn || "", // map nameEn as partNumber for backward compat
    quantity: raw.inStock ? 1 : 0,
    condition: raw.inStock ? "NEW" : "OUT_OF_STOCK",
    isAvailable: raw.inStock ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformFuelStation(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    brand: raw.brand || "",
    address: raw.address || "",
    city: raw.city || "",
    latitude: raw.latitude,
    longitude: raw.longitude,
    hasDiesel: raw.hasDiesel ?? false,
    hasPetrol: raw.hasPetrol ?? false,
    hasEv: raw.hasEv ?? false,
    pricePerLiter: raw.pricePerLiter || 0,
    phone: raw.phone || "",
    fuelTypes: [
      raw.hasPetrol && "PETROL",
      raw.hasDiesel && "DIESEL",
      raw.hasEv && "EV",
    ].filter(Boolean),
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformPlan(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    nameEn: raw.nameEn || "",
    description: raw.description || "",
    price: raw.price || 0,
    duration: raw.interval || "",
    interval: raw.interval || "",
    features: raw.features || [],
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformSubscription(raw: any) {
  return {
    id: raw.uniqueId,
    userName: raw.user
      ? [raw.user.firstName, raw.user.lastName].filter(Boolean).join(" ")
      : "",
    planName: raw.plan?.name || "",
    planPrice: raw.plan?.price || 0,
    status: raw.status || "",
    startDate: raw.startDate || "",
    endDate: raw.endDate || "",
    autoRenew: raw.autoRenew ?? false,
    user: raw.user || null,
    plan: raw.plan || null,
    createdAt: raw.createdAt || "",
  };
}

export function transformFuelLog(raw: any) {
  return {
    id: raw.uniqueId,
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    liters: raw.liters || 0,
    costPerLiter: raw.costPerLiter || 0,
    pricePerLiter: raw.costPerLiter || 0,
    totalCost: raw.totalCost || 0,
    mileage: raw.mileage || 0,
    station: raw.station || "",
    date: raw.date || "",
    notes: raw.notes || "",
    fuelType: raw.fuelType || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformMaintenance(raw: any) {
  return {
    id: raw.uniqueId,
    serviceName: raw.serviceName || "",
    serviceNameEn: raw.serviceNameEn || "",
    kmInterval: raw.kmInterval || 0,
    monthInterval: raw.monthInterval || 0,
    lastServiceDate: raw.lastServiceDate || "",
    lastServiceMileage: raw.lastServiceMileage || 0,
    nextDueDate: raw.nextDueDate || "",
    nextDueMileage: raw.nextDueMileage || 0,
    isOverdue: raw.isOverdue ?? false,
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    intervalKm: raw.kmInterval || 0,
    intervalMonths: raw.monthInterval || 0,
    lastCompletedAt: raw.lastServiceDate || '',
    nextDueAt: raw.nextDueDate || '',
    status: raw.isOverdue ? 'OVERDUE' : 'OK',
    message: raw.serviceName || '',
    severity: raw.isOverdue ? 'HIGH' : 'LOW',
    type: 'MAINTENANCE',
    dueDate: raw.nextDueDate || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformGarageService(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    nameEn: raw.nameEn || "",
    category: raw.category || "",
    basePrice: raw.basePrice || 0,
    estimatedMinutes: raw.estimatedMinutes || 0,
    description: raw.description || "",
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformStaff(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    role: raw.role || "",
    phone: raw.phone || "",
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformCustomer(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    phone: raw.phone || "",
    notes: raw.notes || "",
    totalVisits: raw.totalVisits || 0,
    totalSpent: raw.totalSpent || 0,
    createdAt: raw.createdAt || "",
  };
}

export function transformBranch(raw: any) {
  return {
    id: raw.uniqueId,
    name: raw.name || "",
    address: raw.address || "",
    city: raw.city || "",
    phone: raw.phone || "",
    isActive: raw.isActive ?? true,
    createdAt: raw.createdAt || "",
  };
}

export function transformSale(raw: any) {
  return {
    id: raw.uniqueId,
    vehicleName: raw.yardVehicle
      ? `${raw.yardVehicle.make} ${raw.yardVehicle.model}`
      : "",
    buyerName: raw.buyerName || "",
    buyerPhone: raw.buyerPhone || "",
    salePrice: raw.salePrice || 0,
    price: raw.salePrice || 0,
    saleDate: raw.saleDate || "",
    notes: raw.notes || "",
    status: "SOLD",
    make: raw.yardVehicle?.make || '',
    model: raw.yardVehicle?.model || '',
    year: raw.yardVehicle?.year || 0,
    plateNumber: raw.yardVehicle?.plateNumber || '',
    soldAt: raw.saleDate || '',
    createdAt: raw.createdAt || "",
  };
}

export function transformInquiry(raw: any) {
  return {
    id: raw.uniqueId,
    vehicleName: raw.yardVehicle
      ? `${raw.yardVehicle.make} ${raw.yardVehicle.model}`
      : "",
    buyerName: raw.buyerName || "",
    buyerPhone: raw.buyerPhone || "",
    message: raw.message || "",
    response: raw.response || "",
    status: raw.status || "",
    vehicleInterest: raw.yardVehicle
      ? `${raw.yardVehicle.make} ${raw.yardVehicle.model}`
      : "",
    createdAt: raw.createdAt || "",
  };
}

export function transformServiceRecord(raw: any) {
  return {
    id: raw.uniqueId,
    serviceName: raw.serviceName || "",
    serviceNameEn: raw.serviceNameEn || "",
    category: raw.category || "",
    description: raw.description || "",
    cost: raw.cost || 0,
    mileageAtService: raw.mileageAtService || 0,
    serviceDate: raw.serviceDate || "",
    date: raw.serviceDate || "",
    garageName: raw.garage?.name || "",
    vehicleName: raw.vehicle
      ? `${raw.vehicle.make} ${raw.vehicle.model}`
      : "",
    receiptUrl: raw.receiptUrl || null,
    mechanicName: '',
    status: 'COMPLETED',
    completedAt: raw.serviceDate || '',
    amount: raw.cost || 0,
    notes: raw.description || '',
    createdAt: raw.createdAt || "",
  };
}
