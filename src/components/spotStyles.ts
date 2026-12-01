import type { SpotStatus, SpotType } from '@/types';

export const STATUS_STYLES: Record<SpotStatus, { bg: string; ring: string; text: string }> = {
  Available: { bg: 'bg-emerald-500 hover:bg-emerald-400', ring: 'ring-emerald-200', text: 'text-emerald-700' },
  Reserved: { bg: 'bg-amber-500', ring: 'ring-amber-200', text: 'text-amber-700' },
  Occupied: { bg: 'bg-red-500', ring: 'ring-red-200', text: 'text-red-700' },
  Maintenance: { bg: 'bg-slate-400', ring: 'ring-slate-200', text: 'text-slate-600' },
};

export const TYPE_LABEL: Record<SpotType, string> = {
  Standard: 'Standard',
  EV: 'EV Charging',
  Handicap: 'Handicap',
};

export const TYPE_BADGE: Record<SpotType, string> = {
  Standard: 'bg-slate-100 text-slate-600',
  EV: 'bg-emerald-100 text-emerald-700',
  Handicap: 'bg-sky-100 text-sky-700',
};
