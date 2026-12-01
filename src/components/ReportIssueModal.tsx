import { useState } from 'react';
import { X, AlertTriangle, Send } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { Booking } from '@/types';

const PRESETS = [
  'Spot is dirty / has debris',
  'EV charger not working',
  'Another vehicle in my reserved spot',
  'Payment machine out of order',
  'Lighting issue / unsafe area',
];

export default function ReportIssueModal({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const { reportIssue } = useParking();
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    reportIssue(booking.id, message.trim());
    setSent(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Report an issue
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-3 text-sm text-slate-500">
          For booking <span className="font-mono font-semibold text-emerald-600">{booking.id}</span> ·
          spot {booking.spotLabel} at {booking.lotName}
        </p>

        {sent ? (
          <div className="rounded-xl bg-emerald-50 px-4 py-6 text-center">
            <p className="font-medium text-emerald-700">Report sent to the Admin team.</p>
            <p className="text-sm text-emerald-600">Thank you — we'll look into it.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setMessage(p)}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
                >
                  {p}
                </button>
              ))}
            </div>
            <textarea
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Describe the issue…"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-medium text-white transition hover:bg-amber-400"
            >
              <Send className="h-4 w-4" /> Send report
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
