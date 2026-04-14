export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Garage {
  id: string;
  name: string;
  type: 'general' | 'specialist' | 'bodywork' | 'electrical' | 'tyres';
  image: string;
  rating: number;
  reviewCount: number;
  distance: string;
  address: string;
  phone: string;
  isOpen: boolean;
  openHours: string;
  specialties: string[];
  brands: string[];
  coordinates: Coordinates;
}

export interface FuelStation {
  id: string;
  name: string;
  type: 'petrol' | 'cng' | 'ev';
  image: string;
  distance: string;
  address: string;
  phone: string;
  services: string[];
  pricePerLitre?: string;
  isOpen: boolean;
  coordinates: Coordinates;
}

export interface Mechanic {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviewCount: number;
  specialties: string[];
  brands: string[];
  experience: string;
  phone: string;
  isAvailable: boolean;
  homeVisit: boolean;
  hourlyRate: string;
  location: string;
}

export interface SparePart {
  id: string;
  name: string;
  category: string;
  image: string;
  price: string;
  compatibleCars: string[];
  dealer: string;
  dealerId: string;
  condition: 'new' | 'used' | 'refurbished';
  inStock: boolean;
}

export interface SparePartDealer {
  id: string;
  name: string;
  location: string;
  phone: string;
  rating: number;
  partsCount: number;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  price: string;
  mileage: string;
  image: string;
  fuelType: string;
  transmission: string;
  condition: 'excellent' | 'good' | 'fair';
}

export interface CarYard {
  id: string;
  name: string;
  image: string;
  address: string;
  phone: string;
  rating: number;
  stockCount: number;
  brands: string[];
  priceRange: string;
  vehicles: Vehicle[];
  coordinates: Coordinates;
}

export interface ParkingSpot {
  id: string;
  name: string;
  address: string;
  type: 'open' | 'covered' | 'underground';
  pricePerHour: string;
  totalSpaces: number;
  availableSpaces: number;
  is24Hours: boolean;
  coordinates: Coordinates;
}

export type ServiceType = 'garage' | 'station' | 'mechanic' | 'parking' | 'sos';

export interface MapMarkerData {
  id: string;
  name: string;
  type: ServiceType;
  coordinates: Coordinates;
  rating?: number;
  distance?: string;
  phone?: string;
  isOpen?: boolean;
  subtitle?: string;
}
