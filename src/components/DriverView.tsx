import { useState } from 'react';
import { Map, Ticket } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import VehicleManager from './VehicleManager';
import ParkingGrid from './ParkingGrid';
import MyBookings from './MyBookings';

type Tab = 'map' | 'bookings';

export default function DriverView() {
  const { data } = useParking();
  const [tab, setTab] = useState<Tab>('map');
  const activeCount = data.bookings.filter(
    (b) => b.status === 'Active' || b.status === 'CheckedIn',
  ).length;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 p-5 text-white shadow-sm">
        <p className="text-sm font-medium text-emerald-50">Driver Dashboard</p>
        <h2 className="text-2xl font-bold">
          Hi {data.currentUser ? data.currentUser.name.split(' ')[0] : 'there'}, where to
          today?
        </h2>
        <p className="mt-1 text-sm text-emerald-50">
          Pick a lot, choose a spot, and reserve it in seconds.
        </p>
      </div>

      <div className="flex gap-2 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
        <button
          onClick={() => setTab('map')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'map' ? 'bg-emerald-500 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Map className="h-4 w-4" /> Parking Map
        </button>
        <button
          onClick={() => setTab('bookings')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'bookings'
              ? 'bg-emerald-500 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Ticket className="h-4 w-4" /> My Bookings & Pass
          {activeCount > 0 && (
            <span className="ml-1 rounded-full bg-white/25 px-1.5 text-xs">{activeCount}</span>
          )}
        </button>
      </div>

      {tab === 'map' && (
        <>
          <VehicleManager />
          <ParkingGrid />
        </>
      )}
      {tab === 'bookings' && <MyBookings />}
    </div>
  );
}
