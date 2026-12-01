import { useState } from 'react';
import { Plus, Car as CarIcon, Trash2, Lock } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';

export default function VehicleManager() {
  const { data, myVehicles, addVehicle, removeVehicle } = useParking();
  const [plate, setPlate] = useState('');
  const [makeModel, setMakeModel] = useState('');
  const [error, setError] = useState('');

  if (!data.currentUser) {
    return (
      <section className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200">
        <Lock className="mx-auto mb-2 h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">Sign in to manage your vehicles.</p>
        <p className="text-xs text-slate-400">
          You can save up to 3 license plates once you're signed in.
        </p>
      </section>
    );
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !makeModel.trim()) {
      setError('Enter both a plate and a description.');
      return;
    }
    if (myVehicles.length >= 3) {
      setError('You can save up to 3 vehicles.');
      return;
    }
    const ok = addVehicle(plate.trim(), makeModel.trim());
    if (!ok) {
      setError('That plate is already saved or the limit was reached.');
      return;
    }
    setPlate('');
    setMakeModel('');
    setError('');
  };

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <CarIcon className="h-5 w-5 text-emerald-500" /> My Vehicles
          <span className="text-xs font-normal text-slate-400">
            ({myVehicles.length}/3)
          </span>
        </h2>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {myVehicles.map((v) => (
          <div
            key={v.id}
            className="group flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
          >
            <div className="leading-tight">
              <p className="font-mono text-sm font-semibold tracking-wide text-slate-900">
                {v.plate}
              </p>
              <p className="text-xs text-slate-500">{v.makeModel}</p>
            </div>
            <button
              onClick={() => removeVehicle(v.id)}
              className="text-slate-300 transition hover:text-red-500"
              title="Remove vehicle"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {myVehicles.length === 0 && (
          <p className="text-sm text-slate-400">No vehicles added yet.</p>
        )}
      </div>

      {myVehicles.length < 3 && (
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <input
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="Plate (e.g. FL-123-ABC)"
            className="w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            value={makeModel}
            onChange={(e) => setMakeModel(e.target.value)}
            placeholder="Make / model"
            className="w-44 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
      )}

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </section>
  );
}
