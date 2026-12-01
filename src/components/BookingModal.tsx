import { useState } from 'react';
import { X, Calendar, Clock, Hash, DollarSign, CheckCircle2 } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { ParkingLot, Spot } from '@/types';
import { TYPE_LABEL } from './spotStyles';

export default function BookingModal({
  lot,
  spot,
  onClose,
}: {
  lot: ParkingLot;
  spot: Spot;
  onClose: () => void;
}) {
  const { myVehicles, bookSpot } = useParking();
  const [plate, setPlate] = useState(myVehicles[0]?.plate ?? '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(2);
  const [confirmed, setConfirmed] = useState<{ id: string; price: number } | null>(null);

  const rawPrice = lot.hourlyRate * duration;
  const price = Math.min(rawPrice, lot.dailyMax);
  const capped = rawPrice > lot.dailyMax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate) return;
    const booking = bookSpot({
      lotId: lot.id,
      spotId: spot.id,
      plate,
      date,
      startTime,
      durationHrs: duration,
    });
    setConfirmed({ id: booking.id, price: booking.price });
  };

  if (confirmed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
          <h2 className="text-xl font-bold text-slate-900">Spot Reserved!</h2>
          <p className="mt-1 text-sm text-slate-500">
            {spot.label} at {lot.name}
          </p>
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">Booking ID</p>
            <p className="font-mono text-2xl font-bold text-emerald-600">{confirmed.id}</p>
            <p className="mt-2 text-sm text-slate-600">
              Total: <span className="font-semibold">${confirmed.price.toFixed(2)}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Reserve {spot.label}</h2>
            <p className="text-sm text-slate-500">
              {lot.name} · {TYPE_LABEL[spot.type]}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {myVehicles.length === 0 ? (
          <p className="rounded-lg bg-amber-50 px-3 py-3 text-sm text-amber-700">
            Add a vehicle first to book a spot.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-700">
                <Hash className="h-4 w-4 text-slate-400" /> Vehicle
              </label>
              <select
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                {myVehicles.map((v) => (
                  <option key={v.id} value={v.plate}>
                    {v.plate} — {v.makeModel}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-700">
                  <Calendar className="h-4 w-4 text-slate-400" /> Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-700">
                  <Clock className="h-4 w-4 text-slate-400" /> Start
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Duration: <span className="font-semibold text-emerald-600">{duration} hr</span>
              </label>
              <input
                type="range"
                min={1}
                max={12}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>1 hr</span><span>12 hr</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>${lot.hourlyRate.toFixed(2)}/hr × {duration} hr</span>
                <span>${rawPrice.toFixed(2)}</span>
              </div>
              {capped && (
                <div className="mt-1 flex items-center justify-between text-sm text-amber-600">
                  <span>Daily max applied</span>
                  <span>−${(rawPrice - lot.dailyMax).toFixed(2)}</span>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="flex items-center gap-1 font-semibold text-slate-900">
                  <DollarSign className="h-4 w-4 text-emerald-500" /> Total
                </span>
                <span className="text-xl font-bold text-emerald-600">${price.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-400"
            >
              Confirm Reservation
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
