import { useState } from 'react';
import {
  LayoutDashboard,
  Gauge,
  Car,
  DollarSign,
  Plus,
  Pencil,
  Download,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  CircleCheck,
} from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import { STATUS_STYLES } from './spotStyles';

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminView() {
  const { data, updateLotRates, createLot, setSpotStatus, resolveIssue } = useParking();
  const [editingLot, setEditingLot] = useState<string | null>(null);
  const [rateForm, setRateForm] = useState({ hourly: '3', daily: '18' });
  const [newLot, setNewLot] = useState({ name: '', hourly: '4', daily: '20', count: '8', prefix: 'E' });

  const totalSpots = data.lots.reduce((n, l) => n + l.spots.length, 0);
  const occupied = data.lots.flatMap((l) => l.spots).filter((s) => s.status === 'Occupied').length;
  const occupancyPct = totalSpots > 0 ? Math.round((occupied / totalSpots) * 100) : 0;
  const activeVehicles = data.bookings.filter(
    (b) => b.status === 'CheckedIn' || b.status === 'Active',
  ).length;
  const revenue = data.bookings.reduce((sum, b) => sum + (b.finalFee ?? 0), 0);

  const openIssues = data.issues.filter((i) => !i.resolved);

  const startEdit = (lotId: string, hourly: number, daily: number) => {
    setEditingLot(lotId);
    setRateForm({ hourly: String(hourly), daily: String(daily) });
  };

  const saveRates = (lotId: string) => {
    const hourly = Number(rateForm.hourly);
    const daily = Number(rateForm.daily);
    if (Number.isFinite(hourly) && Number.isFinite(daily) && hourly > 0 && daily > 0) {
      updateLotRates(lotId, hourly, daily);
    }
    setEditingLot(null);
  };

  const handleCreateLot = (e: React.FormEvent) => {
    e.preventDefault();
    const hourly = Number(newLot.hourly);
    const daily = Number(newLot.daily);
    const count = Number(newLot.count);
    if (!newLot.name.trim() || !newLot.prefix.trim()) return;
    if (!(hourly > 0 && daily > 0 && count > 0)) return;
    createLot(newLot.name.trim(), hourly, daily, count, newLot.prefix.trim().toUpperCase());
    setNewLot({ name: '', hourly: '4', daily: '20', count: '8', prefix: 'E' });
  };

  const exportCsv = () => {
    const rows: string[][] = [
      ['Booking ID', 'Lot', 'Spot', 'Plate', 'Date', 'Start', 'Duration (h)', 'Status', 'Fee Paid', 'Checked In', 'Checked Out'],
      ...data.bookings.map((b) => [
        b.id,
        b.lotName,
        b.spotLabel,
        b.plate,
        b.date,
        b.startTime,
        String(b.durationHrs),
        b.status,
        b.finalFee !== undefined ? b.finalFee.toFixed(2) : '0.00',
        b.checkedInAt ? new Date(b.checkedInAt).toLocaleString() : '',
        b.checkedOutAt ? new Date(b.checkedOutAt).toLocaleString() : '',
      ]),
    ];
    downloadCsv('parksmart-revenue.csv', rows);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-5 text-white shadow-sm">
        <p className="text-sm font-medium text-amber-50">Admin Overview</p>
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <LayoutDashboard className="h-7 w-7" /> System analytics & operations
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Gauge className="h-5 w-5 text-white" />}
          label="Live Occupancy"
          value={`${occupancyPct}%`}
          accent="bg-red-500"
        />
        <StatCard
          icon={<Car className="h-5 w-5 text-white" />}
          label="Active Vehicles"
          value={String(activeVehicles)}
          accent="bg-sky-500"
        />
        <StatCard
          icon={<DollarSign className="h-5 w-5 text-white" />}
          label="Total Revenue"
          value={`$${revenue.toFixed(2)}`}
          accent="bg-emerald-500"
        />
      </div>

      {openIssues.length > 0 && (
        <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-amber-800">
            <AlertTriangle className="h-5 w-5" /> Driver Issue Alerts
            <span className="text-xs font-normal text-amber-600">({openIssues.length} open)</span>
          </h3>
          <div className="space-y-2">
            {openIssues.map((issue) => (
              <div
                key={issue.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-amber-200"
              >
                <div className="leading-tight">
                  <p className="text-sm text-slate-800">{issue.message}</p>
                  <p className="text-xs text-slate-500">
                    Booking {issue.bookingId} · {issue.spotLabel} · {issue.lotName} · by {issue.reportedBy} ·{' '}
                    {new Date(issue.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => resolveIssue(issue.id)}
                  className="flex items-center gap-1 rounded-lg bg-amber-500 px-2 py-1 text-xs font-medium text-white transition hover:bg-amber-400"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Lots & rates</h3>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" /> Export Revenue CSV
          </button>
        </div>

        <div className="space-y-3">
          {data.lots.map((lot) => {
            const avail = lot.spots.filter((s) => s.status === 'Available').length;
            const pct = Math.round(((lot.spots.length - avail) / lot.spots.length) * 100);
            return (
              <div key={lot.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{lot.name}</p>
                    <p className="text-xs text-slate-500">
                      {lot.spots.length} spots · {avail} free · {pct}% utilized
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {editingLot === lot.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={rateForm.hourly}
                          onChange={(e) => setRateForm({ ...rateForm, hourly: e.target.value })}
                          className="w-16 rounded border border-slate-300 px-2 py-1 text-sm"
                          placeholder="$/hr"
                        />
                        <input
                          value={rateForm.daily}
                          onChange={(e) => setRateForm({ ...rateForm, daily: e.target.value })}
                          className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                          placeholder="max"
                        />
                        <button
                          onClick={() => saveRates(lot.id)}
                          className="rounded bg-emerald-500 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-400"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingLot(null)}
                          className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 text-sm text-slate-600">
                        <span>${lot.hourlyRate.toFixed(2)}/hr</span>
                        <span className="text-slate-300">·</span>
                        <span>max ${lot.dailyMax.toFixed(2)}</span>
                        <button
                          onClick={() => startEdit(lot.id, lot.hourlyRate, lot.dailyMax)}
                          className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                        >
                          <Pencil className="h-3 w-3" /> Edit rates
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lot.spots.map((spot) => (
                    <button
                      key={spot.id}
                      onClick={() =>
                        setSpotStatus(
                          lot.id,
                          spot.id,
                          spot.status === 'Maintenance' ? 'Available' : 'Maintenance',
                        )
                      }
                      title={`${spot.label} · ${spot.status} — click to toggle maintenance`}
                      className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
                        spot.status === 'Maintenance'
                          ? 'bg-slate-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {spot.status === 'Maintenance' ? (
                        <Wrench className="h-3 w-3" />
                      ) : (
                        <CircleCheck className="h-3 w-3 text-emerald-500" />
                      )}
                      {spot.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className={`h-2.5 w-2.5 rounded ${STATUS_STYLES.Available.bg}`} /> Available
                  </span>
                  <span className="flex items-center gap-1">
                    <Wrench className="h-3 w-3" /> Maintenance
                  </span>
                  <span>Click any spot to toggle maintenance.</span>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
          <Plus className="h-5 w-5 text-emerald-500" /> Create new lot
        </h3>
        <form onSubmit={handleCreateLot} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <input
            value={newLot.name}
            onChange={(e) => setNewLot({ ...newLot, name: e.target.value })}
            placeholder="Lot name"
            className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            value={newLot.prefix}
            onChange={(e) => setNewLot({ ...newLot, prefix: e.target.value })}
            placeholder="Prefix (e.g. E)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            value={newLot.count}
            onChange={(e) => setNewLot({ ...newLot, count: e.target.value })}
            placeholder="Spot count"
            type="number"
            min={1}
            max={40}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            value={newLot.hourly}
            onChange={(e) => setNewLot({ ...newLot, hourly: e.target.value })}
            placeholder="$/hr"
            type="number"
            min={0}
            step={0.5}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <input
            value={newLot.daily}
            onChange={(e) => setNewLot({ ...newLot, daily: e.target.value })}
            placeholder="Daily max"
            type="number"
            min={0}
            step={0.5}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="col-span-2 flex items-center justify-center gap-1 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-400 sm:col-span-2"
          >
            <Plus className="h-4 w-4" /> Add lot
          </button>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Reservation log</h3>
        {data.bookings.length === 0 ? (
          <p className="text-sm text-slate-400">No reservations recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 pr-4">ID</th>
                  <th className="pb-2 pr-4">Lot</th>
                  <th className="pb-2 pr-4">Spot</th>
                  <th className="pb-2 pr-4">Plate</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2 pr-4 font-mono text-xs font-semibold text-emerald-600">{b.id}</td>
                    <td className="py-2 pr-4 text-slate-600">{b.lotName}</td>
                    <td className="py-2 pr-4 font-mono text-slate-900">{b.spotLabel}</td>
                    <td className="py-2 pr-4 font-mono text-slate-900">{b.plate}</td>
                    <td className="py-2 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          b.status === 'Completed'
                            ? 'bg-slate-100 text-slate-600'
                            : b.status === 'CheckedIn'
                              ? 'bg-red-100 text-red-700'
                              : b.status === 'Cancelled'
                                ? 'bg-slate-100 text-slate-400'
                                : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-2 text-right font-semibold text-slate-900">
                      ${b.finalFee !== undefined ? b.finalFee.toFixed(2) : b.price.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
