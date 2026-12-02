import { useState } from 'react';
import { ParkingCircle, Zap, Accessibility } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { Spot, SpotType } from '@/types';
import { filterParkingSpots, PARKING_FILTERS, spotTypeLabel } from '@/lib/parkingFilters';
import { STATUS_STYLES } from './spotStyles';
import BookingModal from './BookingModal';

function TypeIcon({ type }: { type: SpotType }) {
  if (type === 'EV') return <Zap className="h-3 w-3" />;
  if (type === 'Handicap') return <Accessibility className="h-3 w-3" />;
  return <ParkingCircle className="h-3 w-3" />;
}

export default function ParkingGrid() {
  const { data } = useParking();
  const [lotId, setLotId] = useState(data.lots[0]?.id ?? '');
  const [filter, setFilter] = useState<SpotType | 'All'>('All');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [selected, setSelected] = useState<Spot | null>(null);

  const lot = data.lots.find((l) => l.id === lotId) ?? data.lots[0];
  if (!lot) return null;

  const spots = filterParkingSpots(lot.spots, filter, availableOnly);
  const available = lot.spots.filter((s) => s.status === 'Available').length;
  const total = lot.spots.length;

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Parking lot"
            value={lotId}
            onChange={(e) => setLotId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            {data.lots.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="font-mono text-xs">
              {available}/{total} free
            </span>
            <span className="text-slate-300">·</span>
            <span>${lot.hourlyRate.toFixed(2)}/hr · max ${lot.dailyMax.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Parking type">
        {PARKING_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition ${
              filter === f.value
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex cursor-pointer items-center gap-2 text-slate-700">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          Available only
        </label>
        <p role="status" className="text-slate-500">
          {spots.length} {spots.length === 1 ? 'space' : 'spaces'} shown
        </p>
      </div>
      {filter === 'Handicap' && (
        <p className="mb-3 text-sm text-slate-600">
          Accessible spaces may require a permit. This demo does not check permit eligibility.
        </p>
      )}

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
        {spots.map((spot) => {
          const s = STATUS_STYLES[spot.status];
          const clickable = spot.status === 'Available';
          return (
            <button
              key={spot.id}
              disabled={!clickable}
              onClick={() => clickable && setSelected(spot)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs font-bold text-white ring-2 ${s.bg} ${s.ring} ${
                clickable ? 'cursor-pointer' : 'cursor-not-allowed'
              } transition`}
              aria-label={`${spot.label} · ${spotTypeLabel(spot.type)} · ${spot.status}`}
              title={`${spot.label} · ${spotTypeLabel(spot.type)} · ${spot.status}`}
            >
              <span>{spot.label}</span>
              <span className="mt-0.5 flex items-center gap-0.5 text-[10px] font-normal opacity-90">
                <TypeIcon type={spot.type} />
              </span>
            </button>
          );
        })}
        {spots.length === 0 && (
          <div className="col-span-full rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            <p>No spaces match these filters in {lot.name}.</p>
            <button
              type="button"
              onClick={() => { setFilter('All'); setAvailableOnly(false); }}
              className="mt-2 font-semibold text-emerald-700 underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
        {(['Available', 'Reserved', 'Occupied', 'Maintenance'] as const).map((st) => (
          <span key={st} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded ${STATUS_STYLES[st].bg}`} />
            {st}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <Zap className="h-3 w-3 text-emerald-600" /> EV
        </span>
        <span className="flex items-center gap-1.5">
          <Accessibility className="h-3 w-3 text-sky-600" /> Accessible
        </span>
      </div>

      {selected && (
        <BookingModal lot={lot} spot={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
