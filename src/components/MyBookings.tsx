import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CalendarClock,
  Ticket,
  Trash2,
  AlertTriangle,
  Clock,
  MapPin,
  Lock,
} from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { Booking, BookingStatus } from '@/types';
import ReportIssueModal from './ReportIssueModal';

const STATUS_BADGE: Record<BookingStatus, { label: string; cls: string }> = {
  Active: { label: 'Active', cls: 'bg-emerald-100 text-emerald-700' },
  CheckedIn: { label: 'Checked In', cls: 'bg-red-100 text-red-700' },
  Completed: { label: 'Completed', cls: 'bg-slate-200 text-slate-600' },
  Cancelled: { label: 'Cancelled', cls: 'bg-slate-200 text-slate-500' },
};

const EXPIRY_MINUTES = 15;

function minutesSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
}

function BookingCard({ booking }: { booking: Booking }) {
  const { cancelBooking } = useParking();
  const [reportOpen, setReportOpen] = useState(false);

  const badge = STATUS_BADGE[booking.status];
  const past = booking.status === 'Completed' || booking.status === 'Cancelled';
  const minsOld = minutesSince(booking.createdAt);
  const nearExpiry =
    booking.status === 'Active' && minsOld <= EXPIRY_MINUTES;
  const expiryLeft = Math.max(0, EXPIRY_MINUTES - minsOld);

  const qrPayload = useMemo(
    () =>
      JSON.stringify({
        id: booking.id,
        spot: booking.spotLabel,
        lot: booking.lotName,
        plate: booking.plate,
      }),
    [booking.id, booking.spotLabel, booking.lotName, booking.plate],
  );

  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition sm:flex-row ${
        past ? 'border-slate-200 opacity-75' : 'border-slate-200'
      }`}
    >
      <div className="flex shrink-0 justify-center">
        <div className="rounded-xl bg-white p-2 ring-1 ring-slate-200">
          <QRCodeSVG value={qrPayload} size={104} level="M" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-base font-bold text-emerald-600">{booking.id}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {booking.spotLabel} · {booking.lotName}
          </span>
          <span className="font-mono text-slate-900">{booking.plate}</span>
          <span className="flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
            {booking.date} at {booking.startTime}
          </span>
          <span>{booking.durationHrs}h</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Estimate</span>
          <span className="font-semibold text-slate-900">${booking.price.toFixed(2)}</span>
        </div>
        {booking.finalFee !== undefined && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Paid at checkout</span>
            <span className="font-semibold text-emerald-600">${booking.finalFee.toFixed(2)}</span>
          </div>
        )}

        {nearExpiry && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
            <Clock className="h-4 w-4" />
            Reservation window: {expiryLeft} min left to check in. Show your QR pass at the gate.
          </div>
        )}

        <div className="mt-1 flex flex-wrap gap-2">
          {booking.status === 'Active' && (
            <button
              onClick={() => cancelBooking(booking.id)}
              className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 ring-1 ring-red-200 transition hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" /> Cancel Reservation
            </button>
          )}
          <button
            onClick={() => setReportOpen(true)}
            className="flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200 transition hover:bg-amber-100"
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Report Issue
          </button>
        </div>
      </div>

      {reportOpen && (
        <ReportIssueModal booking={booking} onClose={() => setReportOpen(false)} />
      )}
    </div>
  );
}

export default function MyBookings() {
  const { data, myBookings } = useParking();

  if (!data.currentUser) {
    return (
      <section className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <Lock className="mx-auto mb-2 h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">Sign in to see your bookings and QR passes.</p>
      </section>
    );
  }

  const active = myBookings.filter(
    (b) => b.status === 'Active' || b.status === 'CheckedIn',
  );
  const past = myBookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled',
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Ticket className="h-5 w-5 text-emerald-500" />
        <h2 className="text-lg font-semibold text-slate-900">My Bookings & Pass</h2>
      </div>

      {myBookings.length === 0 && (
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
          <Ticket className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-500">No bookings yet.</p>
          <p className="text-xs text-slate-400">
            Reserve a spot from the map above to get your QR pass.
          </p>
        </div>
      )}

      {active.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Active ({active.length})
          </p>
          {active.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            History ({past.length})
          </p>
          {past.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </section>
  );
}
