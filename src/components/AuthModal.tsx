import { useState } from 'react';
import { X, LogIn, UserPlus, Car, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';

const PRESET_MODELS = ['Tesla Model 3', 'Honda Civic', 'Toyota Camry', 'Ford F-150', 'BMW 3 Series', 'Hyundai Ioniq 5'];

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { login, register, addVehicle, removeVehicle, myVehicles } = useParking();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [step, setStep] = useState<'form' | 'vehicles' | 'done'>('form');
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [vehicleError, setVehicleError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && password !== confirmPassword) {
      setMessage({ ok: false, text: 'Passwords do not match.' });
      return;
    }
    const res =
      mode === 'login'
        ? login(email, password)
        : register(name, email, password);
    if (!res.ok) {
      setMessage({ ok: false, text: res.message });
      return;
    }
    if (mode === 'login') {
      setMessage({ ok: true, text: res.message });
      setTimeout(onClose, 800);
    } else {
      setStep('vehicles');
    }
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !model.trim()) {
      setVehicleError('Enter both a plate and a make/model.');
      return;
    }
    if (myVehicles.length >= 3) {
      setVehicleError('You can save up to 3 vehicles.');
      return;
    }
    const ok = addVehicle(plate.trim(), model.trim());
    if (!ok) {
      setVehicleError('That plate is already saved or the limit was reached.');
      return;
    }
    setPlate('');
    setModel('');
    setVehicleError('');
  };

  const finish = () => {
    setStep('done');
    setTimeout(onClose, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        {step === 'done' ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
            <p className="text-lg font-semibold text-slate-900">You're all set!</p>
            <p className="text-sm text-slate-500">Welcome to ParkSmart.</p>
          </div>
        ) : step === 'vehicles' ? (
          <>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Add your vehicles</h2>
              <button onClick={finish} className="text-sm text-slate-400 hover:text-slate-700">
                Skip
              </button>
            </div>
            <p className="mb-4 text-sm text-slate-500">
              Save up to 3 license plates — you'll pick one each time you reserve a spot.
            </p>

            <div className="mb-3 space-y-2">
              {myVehicles.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <div className="leading-tight">
                    <p className="font-mono text-sm font-semibold text-slate-900">{v.plate}</p>
                    <p className="text-xs text-slate-500">{v.makeModel}</p>
                  </div>
                  <button
                    onClick={() => removeVehicle(v.id)}
                    className="text-slate-300 transition hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {myVehicles.length === 0 && (
                <p className="text-sm text-slate-400">No vehicles yet.</p>
              )}
            </div>

            {myVehicles.length < 3 && (
              <form onSubmit={handleAddVehicle} className="space-y-2">
                <input
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  placeholder="Plate (e.g. FL-123-ABC)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Make / model"
                  list="preset-models"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <datalist id="preset-models">
                  {PRESET_MODELS.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                >
                  <Plus className="h-4 w-4" /> Add vehicle
                </button>
              </form>
            )}
            {vehicleError && <p className="mt-2 text-sm text-red-500">{vehicleError}</p>}

            <button
              onClick={finish}
              className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-400"
            >
              {myVehicles.length > 0 ? 'Done' : 'Continue without vehicles'}
            </button>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 flex rounded-lg bg-slate-100 p-1">
              <button
                onClick={() => { setMode('login'); setMessage(null); }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow' : 'text-slate-500'
                }`}
              >
                <LogIn className="h-4 w-4" /> Login
              </button>
              <button
                onClick={() => { setMode('register'); setMessage(null); }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow' : 'text-slate-500'
                }`}
              >
                <UserPlus className="h-4 w-4" /> Register
              </button>
            </div>

            <form onSubmit={submit} className="space-y-3">
              {mode === 'register' && (
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              )}
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
              {mode === 'register' && (
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              )}
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white transition hover:bg-emerald-400"
              >
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            {message && (
              <p
                className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                  message.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}
              >
                {message.text}
              </p>
            )}

            <p className="mt-4 flex items-center justify-center gap-1 text-center text-xs text-slate-400">
              <Car className="h-3.5 w-3.5" />
              Demo logins: alex@university.edu / demo1234 · admin@parksmart.io / admin1234
            </p>
          </>
        )}
      </div>
    </div>
  );
}
