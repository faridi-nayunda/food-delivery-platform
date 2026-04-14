import { ParkingSpot } from './types';

export const parkingSpots: ParkingSpot[] = [
  {
    id: 'p1',
    name: 'Mlimani City Parking',
    address: 'Sam Nujoma Road, Kinondoni',
    type: 'covered',
    pricePerHour: 'TSh 2,000',
    totalSpaces: 500,
    availableSpaces: 123,
    is24Hours: true,
    coordinates: { lat: -6.7730, lng: 39.2320 },
  },
  {
    id: 'p2',
    name: 'Slipway Parking',
    address: 'Slipway Road, Msasani',
    type: 'open',
    pricePerHour: 'TSh 1,500',
    totalSpaces: 200,
    availableSpaces: 45,
    is24Hours: false,
    coordinates: { lat: -6.7440, lng: 39.2710 },
  },
  {
    id: 'p3',
    name: 'Posta Underground',
    address: 'Ohio Street, Ilala',
    type: 'underground',
    pricePerHour: 'TSh 3,000',
    totalSpaces: 150,
    availableSpaces: 8,
    is24Hours: true,
    coordinates: { lat: -6.8165, lng: 39.2900 },
  },
];
