import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppData,
  Booking,
  BookingStatus,
  Issue,
  ParkingLot,
  RegisteredUser,
  Role,
  Spot,
  SpotStatus,
  User,
  Vehicle,
} from '@/types';

const STORAGE_KEY = 'parksmart_data_v2';

function makeSpots(
  rows: { prefix: string; count: number }[],
  defs: [string, Spot['type'], Spot['status']][],
): Spot[] {
  const labels: string[] = [];
  for (const row of rows) {
    for (let i = 1; i <= row.count; i++) labels.push(`${row.prefix}${i}`);
  }
  return labels.map((label, idx) => {
    const def = defs[idx] ?? ['Standard', 'Available'];
    return {
      id: `spot-${label}`,
      label,
      type: def[1],
      status: def[2],
    };
  });
}

function createSeedData(): AppData {
  const user: User = { id: 'u1', name: 'Alex Rivera', email: 'alex@university.edu' };
  const vehicles: Vehicle[] = [
    { id: 'v1', plate: 'FL-842-KLP', makeModel: 'Tesla Model 3', ownerId: user.id },
    { id: 'v2', plate: 'FL-109-MNB', makeModel: 'Honda Civic', ownerId: user.id },
  ];

  const northSpots = makeSpots(
    [{ prefix: 'A', count: 8 }, { prefix: 'B', count: 8 }],
    [
      ['A1', 'EV', 'Available'],
      ['A2', 'Standard', 'Available'],
      ['A3', 'Standard', 'Occupied'],
      ['A4', 'Handicap', 'Available'],
      ['A5', 'EV', 'Reserved'],
      ['A6', 'Standard', 'Available'],
      ['A7', 'Standard', 'Maintenance'],
      ['A8', 'Standard', 'Available'],
      ['B1', 'Standard', 'Occupied'],
      ['B2', 'EV', 'Available'],
      ['B3', 'Standard', 'Available'],
      ['B4', 'Standard', 'Reserved'],
      ['B5', 'Standard', 'Available'],
      ['B6', 'Handicap', 'Available'],
      ['B7', 'Standard', 'Occupied'],
      ['B8', 'EV', 'Available'],
    ],
  );

  const downtownSpots = makeSpots(
    [{ prefix: 'C', count: 6 }, { prefix: 'D', count: 6 }],
    [
      ['C1', 'Standard', 'Available'],
      ['C2', 'EV', 'Reserved'],
      ['C3', 'Standard', 'Occupied'],
      ['C4', 'Standard', 'Available'],
      ['C5', 'Handicap', 'Available'],
      ['C6', 'Standard', 'Maintenance'],
      ['D1', 'EV', 'Available'],
      ['D2', 'Standard', 'Available'],
      ['D3', 'Standard', 'Occupied'],
      ['D4', 'Standard', 'Reserved'],
      ['D5', 'Standard', 'Available'],
      ['D6', 'EV', 'Available'],
    ],
  );

  const lots: ParkingLot[] = [
    {
      id: 'lot1',
      name: 'North Campus Garage',
      hourlyRate: 3.0,
      dailyMax: 18.0,
      spots: northSpots,
    },
    {
      id: 'lot2',
      name: 'Downtown Plaza Lot',
      hourlyRate: 5.0,
      dailyMax: 25.0,
      spots: downtownSpots,
    },
  ];

  const registeredUsers: RegisteredUser[] = [
    { id: 'u1', name: user.name, email: user.email, password: 'demo1234', role: 'Driver' },
    {
      id: 'u2',
      name: 'Sam Ortiz',
      email: 'attendant@parksmart.io',
      password: 'attend1234',
      role: 'Attendant',
    },
    {
      id: 'u3',
      name: 'Morgan Lee',
      email: 'admin@parksmart.io',
      password: 'admin1234',
      role: 'Admin',
    },
  ];

  return {
    currentUser: null,
    vehicles,
    lots,
    bookings: [],
    issues: [],
    registeredUsers,
  };
}

function generateBookingId(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `PK-${n}`;
}

function makeLotId(name: string): string {
  return `lot-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
}

function generateSpots(prefix: string, count: number): Spot[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `spot-${prefix}${i + 1}`,
    label: `${prefix}${i + 1}`,
    type: 'Standard' as const,
    status: 'Available' as const,
  }));
}

interface ParkingContextValue {
  data: AppData;
  role: Role;
  setRole: (r: Role) => void;
  myVehicles: Vehicle[];
  myBookings: Booking[];
  addVehicle: (plate: string, makeModel: string) => boolean;
  removeVehicle: (id: string) => void;
  bookSpot: (input: {
    lotId: string;
    spotId: string;
    plate: string;
    date: string;
    startTime: string;
    durationHrs: number;
  }) => Booking;
  cancelBooking: (id: string) => void;
  checkIn: (bookingId: string) => { ok: boolean; message: string };
  checkOut: (bookingId: string) => { ok: boolean; message: string; fee: number };
  reportIssue: (bookingId: string, message: string) => void;
  resolveIssue: (id: string) => void;
  setSpotStatus: (lotId: string, spotId: string, status: SpotStatus) => void;
  updateLotRates: (lotId: string, hourlyRate: number, dailyMax: number) => void;
  createLot: (name: string, hourlyRate: number, dailyMax: number, spotCount: number, prefix: string) => void;
  resetDemo: () => void;
  switchAccount: (userId: string) => void;
  register: (name: string, email: string, password: string) => { ok: boolean; message: string };
  login: (email: string, password: string) => { ok: boolean; message: string };
  logout: () => void;
}

const ParkingContext = createContext<ParkingContextValue | undefined>(undefined);

export function ParkingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppData>;
        if (parsed && parsed.lots && parsed.vehicles) {
          const seed = createSeedData();
          const stored = new Set((parsed.registeredUsers ?? []).map((u) => u.email.toLowerCase()));
          const missingSeedUsers = seed.registeredUsers.filter(
            (u) => !stored.has(u.email.toLowerCase()),
          );
          const mergedUsers = [
            ...(parsed.registeredUsers ?? []),
            ...missingSeedUsers,
          ].map((u) => ({ ...u, role: u.role ?? 'Driver' }) as RegisteredUser);
          return {
            ...parsed,
            issues: parsed.issues ?? [],
            currentUser: null,
            registeredUsers: mergedUsers.length > 0 ? mergedUsers : seed.registeredUsers,
            vehicles: (parsed.vehicles ?? []).map((v) => ({ ...v, ownerId: v.ownerId ?? 'u1' })),
            bookings: (parsed.bookings ?? []).map((b) => ({ ...b, ownerId: b.ownerId ?? 'u1' })),
          } as AppData;
        }
      }
    } catch {
      /* ignore */
    }
    return createSeedData();
  });
  const [role, setRole] = useState<Role>('Driver');

  const myVehicles = data.currentUser
    ? data.vehicles.filter((v) => v.ownerId === data.currentUser!.id)
    : [];
  const myBookings = data.currentUser
    ? data.bookings.filter((b) => b.ownerId === data.currentUser!.id)
    : [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addVehicle = (plate: string, makeModel: string): boolean => {
    const ownerId = data.currentUser?.id;
    if (!ownerId) return false;
    let added = false;
    setData((d) => {
      const mine = d.vehicles.filter((v) => v.ownerId === ownerId);
      if (mine.length >= 3) return d;
      if (mine.some((v) => v.plate.toUpperCase() === plate.toUpperCase())) return d;
      added = true;
      const vehicle: Vehicle = {
        id: `v-${Date.now()}`,
        plate: plate.toUpperCase(),
        makeModel,
        ownerId,
      };
      return { ...d, vehicles: [...d.vehicles, vehicle] };
    });
    return added;
  };

  const removeVehicle = (id: string) => {
    const ownerId = data.currentUser?.id;
    if (!ownerId) return;
    setData((d) => ({
      ...d,
      vehicles: d.vehicles.filter((v) => !(v.id === id && v.ownerId === ownerId)),
    }));
  };

  const bookSpot = (input: {
    lotId: string;
    spotId: string;
    plate: string;
    date: string;
    startTime: string;
    durationHrs: number;
  }): Booking => {
    const lot = data.lots.find((l) => l.id === input.lotId);
    const spot = lot?.spots.find((s) => s.id === input.spotId);
    const price = Math.min(
      (lot?.hourlyRate ?? 0) * input.durationHrs,
      lot?.dailyMax ?? Infinity,
    );
    const booking: Booking = {
      id: generateBookingId(),
      ownerId: data.currentUser?.id ?? '',
      lotId: input.lotId,
      lotName: lot?.name ?? '',
      spotId: input.spotId,
      spotLabel: spot?.label ?? '',
      plate: input.plate,
      date: input.date,
      startTime: input.startTime,
      durationHrs: input.durationHrs,
      price,
      createdAt: new Date().toISOString(),
      status: 'Active',
    };
    setData((d) => ({
      ...d,
      bookings: [booking, ...d.bookings],
      lots: d.lots.map((l) =>
        l.id === input.lotId
          ? {
              ...l,
              spots: l.spots.map((s) =>
                s.id === input.spotId ? { ...s, status: 'Reserved' } : s,
              ),
            }
          : l,
      ),
    }));
    return booking;
  };

  const cancelBooking = (id: string) => {
    setData((d) => {
      const booking = d.bookings.find((b) => b.id === id);
      if (!booking) return d;
      const stillOnLot = booking.status === 'Active' || booking.status === 'CheckedIn';
      return {
        ...d,
        bookings: d.bookings.map((b) =>
          b.id === id ? { ...b, status: 'Cancelled' as BookingStatus } : b,
        ),
        lots: stillOnLot
          ? d.lots.map((l) =>
              l.id === booking.lotId
                ? {
                    ...l,
                    spots: l.spots.map((s) =>
                      s.id === booking.spotId ? { ...s, status: 'Available' } : s,
                    ),
                  }
                : l,
            )
          : d.lots,
      };
    });
  };

  const checkIn = (bookingId: string): { ok: boolean; message: string } => {
    const booking = data.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, message: 'Booking not found.' };
    if (booking.status === 'CheckedIn')
      return { ok: false, message: 'This booking is already checked in.' };
    if (booking.status === 'Completed')
      return { ok: false, message: 'This booking is already completed.' };
    if (booking.status === 'Cancelled')
      return { ok: false, message: 'This booking was cancelled.' };

    setData((d) => ({
      ...d,
      bookings: d.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'CheckedIn' as BookingStatus, checkedInAt: new Date().toISOString() }
          : b,
      ),
      lots: d.lots.map((l) =>
        l.id === booking.lotId
          ? {
              ...l,
              spots: l.spots.map((s) =>
                s.id === booking.spotId ? { ...s, status: 'Occupied' } : s,
              ),
            }
          : l,
      ),
    }));
    return { ok: true, message: `Checked in at spot ${booking.spotLabel}.` };
  };

  const checkOut = (bookingId: string): { ok: boolean; message: string; fee: number } => {
    const booking = data.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, message: 'Booking not found.', fee: 0 };
    if (booking.status === 'Completed')
      return { ok: false, message: 'Already completed.', fee: 0 };
    if (booking.status !== 'CheckedIn')
      return { ok: false, message: 'Must check in before checking out.', fee: 0 };

    const lot = data.lots.find((l) => l.id === booking.lotId);
    const rate = lot?.hourlyRate ?? 0;
    const max = lot?.dailyMax ?? Infinity;
    const checkedInAt = booking.checkedInAt ? new Date(booking.checkedInAt) : new Date();
    const hours = Math.max(
      booking.durationHrs,
      Math.ceil((Date.now() - checkedInAt.getTime()) / (1000 * 60 * 60)) || 1,
    );
    const fee = Math.min(rate * hours, max);

    setData((d) => ({
      ...d,
      bookings: d.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Completed' as BookingStatus,
              checkedOutAt: new Date().toISOString(),
              finalFee: fee,
            }
          : b,
      ),
      lots: d.lots.map((l) =>
        l.id === booking.lotId
          ? {
              ...l,
              spots: l.spots.map((s) =>
                s.id === booking.spotId ? { ...s, status: 'Available' } : s,
              ),
            }
          : l,
      ),
    }));
    return { ok: true, message: `Checked out. Fee: $${fee.toFixed(2)}`, fee };
  };

  const reportIssue = (bookingId: string, message: string) => {
    const booking = data.bookings.find((b) => b.id === bookingId);
    const issue: Issue = {
      id: `iss-${Date.now()}`,
      bookingId,
      spotLabel: booking?.spotLabel ?? '—',
      lotName: booking?.lotName ?? '—',
      message,
      reportedBy: data.currentUser?.name ?? 'Guest',
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    setData((d) => ({ ...d, issues: [issue, ...d.issues] }));
  };

  const resolveIssue = (id: string) => {
    setData((d) => ({
      ...d,
      issues: d.issues.map((i) => (i.id === id ? { ...i, resolved: true } : i)),
    }));
  };

  const setSpotStatus = (lotId: string, spotId: string, status: SpotStatus) => {
    setData((d) => ({
      ...d,
      lots: d.lots.map((l) =>
        l.id === lotId
          ? {
              ...l,
              spots: l.spots.map((s) => (s.id === spotId ? { ...s, status } : s)),
            }
          : l,
      ),
    }));
  };

  const updateLotRates = (lotId: string, hourlyRate: number, dailyMax: number) => {
    setData((d) => ({
      ...d,
      lots: d.lots.map((l) =>
        l.id === lotId ? { ...l, hourlyRate, dailyMax } : l,
      ),
    }));
  };

  const createLot = (
    name: string,
    hourlyRate: number,
    dailyMax: number,
    spotCount: number,
    prefix: string,
  ) => {
    const lot: ParkingLot = {
      id: makeLotId(name),
      name,
      hourlyRate,
      dailyMax,
      spots: generateSpots(prefix, spotCount),
    };
    setData((d) => ({ ...d, lots: [...d.lots, lot] }));
  };

  const resetDemo = () => {
    const seed = createSeedData();
    setData(seed);
    setRole('Driver');
  };

  const register = (name: string, email: string, password: string) => {
    const exists = data.registeredUsers.some(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (exists) return { ok: false, message: 'An account with that email already exists.' };
    const newUser: RegisteredUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      password,
      role: 'Driver',
    };
    const asUser: User = { id: newUser.id, name, email };
    setData((d) => ({
      ...d,
      registeredUsers: [...d.registeredUsers, newUser],
      currentUser: asUser,
    }));
    setRole('Driver');
    return { ok: true, message: 'Account created. You are now signed in.' };
  };

  const login = (email: string, password: string) => {
    const found = data.registeredUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!found) return { ok: false, message: 'Invalid email or password.' };
    setData((d) => ({
      ...d,
      currentUser: { id: found.id, name: found.name, email: found.email },
    }));
    setRole(found.role ?? 'Driver');
    return { ok: true, message: `Welcome back, ${found.name}.` };
  };

  const switchAccount = (userId: string) => {
    const found = data.registeredUsers.find(
      (u) => u.id === userId || u.email.toLowerCase() === userId.toLowerCase(),
    );
    if (!found) return;
    setData((d) => ({
      ...d,
      currentUser: { id: found.id, name: found.name, email: found.email },
    }));
    setRole(found.role ?? 'Driver');
  };

  const logout = () => {
    setData((d) => ({ ...d, currentUser: null }));
    setRole('Driver');
  };

  const value: ParkingContextValue = {
    data,
    role,
    setRole,
    myVehicles,
    myBookings,
    addVehicle,
    removeVehicle,
    bookSpot,
    cancelBooking,
    checkIn,
    checkOut,
    reportIssue,
    resolveIssue,
    setSpotStatus,
    updateLotRates,
    createLot,
    resetDemo,
    switchAccount,
    register,
    login,
    logout,
  };

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useParking(): ParkingContextValue {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
}
