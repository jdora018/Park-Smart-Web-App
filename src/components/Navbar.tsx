import { useEffect, useRef, useState } from 'react';
import { Car, RotateCcw, ChevronDown, Check, LogOut, User2 } from 'lucide-react';
import { useParking } from '@/context/ParkingContext';
import type { Role } from '@/types';
import AuthModal from './AuthModal';

const ROLES: Role[] = ['Driver', 'Attendant', 'Admin'];

const ROLE_COLORS: Record<Role, string> = {
  Driver: 'bg-emerald-500 text-white',
  Attendant: 'bg-sky-500 text-white',
  Admin: 'bg-amber-500 text-white',
};

const ROLE_DOT: Record<Role, string> = {
  Driver: 'bg-emerald-500',
  Attendant: 'bg-sky-500',
  Admin: 'bg-amber-500',
};

export default function Navbar() {
  const { data, role, setRole, resetDemo, logout, switchAccount } = useParking();
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const accounts = data.registeredUsers;

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A] text-slate-100 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500">
            <Car className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <h1 className="text-lg font-bold tracking-tight">ParkSmart</h1>
            <p className="text-[11px] text-slate-400">Smart Car Parking System</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-full bg-slate-800 p-1 sm:flex">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition-all ${
                  role === r ? ROLE_COLORS[r] : 'text-slate-300 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="rounded-full bg-slate-800 px-3 py-1 text-sm font-medium text-slate-100 sm:hidden"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-slate-700"
            >
              {data.currentUser ? (
                <>
                  <User2 className="h-4 w-4 text-slate-400" />
                  <span className="hidden md:inline">{data.currentUser.name}</span>
                </>
              ) : (
                <>
                  <User2 className="h-4 w-4 text-slate-400" />
                  <span className="hidden md:inline">Guest</span>
                </>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-slate-200">
                <p className="border-b border-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Switch account (demo)
                </p>
                {accounts.map((u) => {
                  const active = data.currentUser?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchAccount(u.id);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left transition hover:bg-slate-50"
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${ROLE_DOT[u.role]}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">
                          {u.name}
                        </span>
                        <span className="block truncate text-xs text-slate-400">{u.email}</span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          u.role === 'Admin'
                            ? 'bg-amber-100 text-amber-700'
                            : u.role === 'Attendant'
                              ? 'bg-sky-100 text-sky-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {u.role}
                      </span>
                      {active && <Check className="h-4 w-4 shrink-0 text-emerald-500" />}
                    </button>
                  );
                })}
                {data.currentUser && (
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                )}
                {!data.currentUser && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setAuthOpen(true);
                    }}
                    className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-medium text-emerald-600 transition hover:bg-emerald-50"
                  >
                    <User2 className="h-4 w-4" /> Login / Register…
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            onClick={resetDemo}
            title="Reset all demo data"
            className="flex items-center gap-1 rounded-full bg-slate-800 px-3 py-1 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </header>
  );
}
