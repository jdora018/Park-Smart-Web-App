export type Role = 'Driver' | 'Attendant' | 'Admin';
export type SpotType = 'Standard' | 'EV' | 'Handicap';
export type SpotStatus = 'Available' | 'Reserved' | 'Occupied' | 'Maintenance';
export type BookingStatus = 'Active' | 'CheckedIn' | 'Completed' | 'Cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  makeModel: string;
  ownerId: string;
}

export interface Spot {
  id: string;
  label: string;
  type: SpotType;
  status: SpotStatus;
}

export interface ParkingLot {
  id: string;
  name: string;
  hourlyRate: number;
  dailyMax: number;
  spots: Spot[];
}

export interface Booking {
  id: string;
  ownerId: string;
  lotId: string;
  lotName: string;
  spotId: string;
  spotLabel: string;
  plate: string;
  date: string;
  startTime: string;
  durationHrs: number;
  price: number;
  createdAt: string;
  status: BookingStatus;
  checkedInAt?: string;
  checkedOutAt?: string;
  finalFee?: number;
}

export interface Issue {
  id: string;
  bookingId: string;
  spotLabel: string;
  lotName: string;
  message: string;
  reportedBy: string;
  createdAt: string;
  resolved: boolean;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface AppData {
  currentUser: User | null;
  vehicles: Vehicle[];
  lots: ParkingLot[];
  bookings: Booking[];
  issues: Issue[];
  registeredUsers: RegisteredUser[];
}
