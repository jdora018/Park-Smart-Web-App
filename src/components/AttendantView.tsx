import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  LogIn,
  LogOut,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
} from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { Booking } from '@/types';

function fmtTime(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AttendantView() {
  const { data, checkIn, checkOut } = useParking();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<Booking | null>(null);

  const activeBookings = useMemo(
    () => data.bookings.filter((b) => b.status === 'Active' || b.status === 'CheckedIn'),
    [data.bookings],
  );

  const matched = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return null;
    return (
      data.bookings.find((b) => b.id.toUpperCase() === q) ??
      data.bookings.find((b) => b.plate.toUpperCase() === q) ??
      null
    );
  }, [query, data.bookings]);

  const handleCheckIn = (bookingId: string) => {
    const res = checkIn(bookingId);
    setResult(res);
    setQuery('');
  };

  const handleCheckout = (booking: Booking) => {
    setPendingCheckout(booking);
  };

  const confirmCheckout = () => {
    if (!pendingCheckout) return;
    const res = checkOut(pendingCheckout.id);
    setResult(res);
    setPendingCheckout(null);
    setQuery('');
  };

  const matchState = matched?.status;
  const lot = data.lots.find((l) => l.id === matched?.lotId);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 p-5 text-white shadow-sm">
        <p className="text-sm font-medium text-sky-50">Attendant Gate Terminal</p>
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <ShieldCheck className="h-7 w-7" /> Gate operations
        </h2>
        <p className="mt-1 text-sm text-sky-50">
          Look up a booking by ID or plate, then check vehicles in and out.
        </p>
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Lookup</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setResult(null); }}
            placeholder="Enter 6-digit Booking ID or license plate…"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        {matched && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-bold text-emerald-600">{matched.id}</p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3 w-3" /> {matched.spotLabel} · {matched.lotName}
                </p>
                <p className="text-xs text-slate-500">
                  {matched.plate} · {matched.date} {matched.startTime} · {matched.durationHrs}h
                </p>
                {matched.checkedInAt && (
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3 w-3" /> Checked in at {fmtTime(matched.checkedInAt)}
                  </p>
                )}
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  matchState === 'Active'
                    ? 'bg-amber-100 text-amber-700'
                    : matchState === 'CheckedIn'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {matchState}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {matched.status === 'Active' && (
                <button
                  onClick={() => handleCheckIn(matched.id)}
                  className="flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-400"
                >
                  <LogIn className="h-4 w-4" /> Check-In
                </button>
              )}
              {matched.status === 'CheckedIn' && (
                <button
                  onClick={() => handleCheckout(matched)}
                  className="flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-400"
                >
                  <LogOut className="h-4 w-4" /> Check-Out
                </button>
              )}
              {(matched.status === 'Completed' || matched.status === 'Cancelled') && (
                <p className="text-xs text-slate-400">No further gate action available.</p>
              )}
            </div>
          </div>
        )}

        {query && !matched && (
          <p className="mt-3 flex items-center gap-1 text-sm text-red-500">
            <AlertCircle className="h-4 w-4" /> No booking matches "{query}".
          </p>
        )}

        {result && (
          <p
            className={`mt-3 flex items-center gap-1 rounded-lg px-3 py-2 text-sm ${
              result.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {result.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {result.message}
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Active bookings</h3>
        {activeBookings.length === 0 ? (
          <p className="text-sm text-slate-400">No active bookings right now.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {activeBookings.map((b) => (
              <button
                key={b.id}
                onClick={() => { setQuery(b.id); setResult(null); }}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:bg-slate-100"
              >
                <div className="leading-tight">
                  <p className="font-mono text-sm font-semibold text-emerald-600">{b.id}</p>
                  <p className="text-xs text-slate-500">
                    {b.spotLabel} · {b.plate}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    b.status === 'Active'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {b.status === 'Active' ? 'Check-In' : 'On Lot'}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {pendingCheckout && lot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            <DollarSign className="mx-auto mb-2 h-10 w-10 text-emerald-500" />
            <h2 className="text-xl font-bold text-slate-900">Confirm Payment & Open Gate</h2>
            <p className="mt-1 text-sm text-slate-500">
              {pendingCheckout.spotLabel} · {pendingCheckout.plate}
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">Fee due</p>
              <p className="text-3xl font-bold text-emerald-600">
                ${Math.min(
                  lot.hourlyRate * pendingCheckout.durationHrs,
                  lot.dailyMax,
                ).toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {lot.hourlyRate.toFixed(2)}/hr · {pendingCheckout.durationHrs}h · cap ${lot.dailyMax.toFixed(2)}
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setPendingCheckout(null)}
                className="flex-1 rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmCheckout}
                className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-400"
              >
                Confirm & Open Gate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
