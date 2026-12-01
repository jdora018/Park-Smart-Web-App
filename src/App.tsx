import { ParkingProvider, useParking } from '@/context/ParkingContext';
import Navbar from '@/components/Navbar';
import DriverView from '@/components/DriverView';
import AttendantView from '@/components/AttendantView';
import AdminView from '@/components/AdminView';

function Dashboard() {
  const { role } = useParking();
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {role === 'Driver' && <DriverView />}
        {role === 'Attendant' && <AttendantView />}
        {role === 'Admin' && <AdminView />}
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-400">
        ParkSmart · Smart Car Parking System · Data is saved locally in your browser
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ParkingProvider>
      <Dashboard />
    </ParkingProvider>
  );
}
