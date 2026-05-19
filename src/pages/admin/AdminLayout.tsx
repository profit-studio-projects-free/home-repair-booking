import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarClock,
  CalendarX2,
  Clock,
  Home,
  LayoutGrid,
  LogOut,
  Settings,
  Wrench,
  Menu,
  X,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import AdminLogin from './AdminLogin';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarClock },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: CalendarX2 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const auth = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (auth.loading || !auth.checked) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 rounded-full border-2 border-ink-200 border-t-ink-900 animate-spin" />
          <p className="mt-4 text-sm text-ink-500">Verifying access…</p>
        </div>
      </div>
    );
  }

  if (!auth.session) {
    return <AdminLogin signIn={auth.signIn} />;
  }

  if (!auth.isAdmin) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-card border border-ink-100 p-8 text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="heading-md mt-5">Not authorized</h1>
          <p className="text-ink-600 mt-3 text-sm">
            You are signed in, but you are not authorized as an admin.
          </p>
          {auth.authError && (
            <div className="mt-4 text-xs rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 inline-flex items-start gap-2 text-left">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{auth.authError}</span>
            </div>
          )}
          <button onClick={auth.signOut} className="btn-outline mt-6 w-full justify-center">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-ink-950 text-ink-100 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-6 py-6 flex items-center gap-3 border-b border-white/10">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 flex items-center justify-center">
            <Wrench className="h-4 w-4 text-ink-950" />
          </span>
          <div className="leading-tight">
            <p className="font-display font-bold text-white">HomeCraft</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ink-400">Admin Console</p>
          </div>
          <button
            className="ml-auto lg:hidden p-2 rounded-lg hover:bg-white/5"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 text-white shadow-inner'
                      : 'text-ink-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <a
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-300 hover:bg-white/5 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Public website
          </a>
          <button
            onClick={auth.signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-300 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
          <div className="pt-3 mt-1 border-t border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-ink-500">Signed in as</p>
            <p className="text-xs text-ink-300 mt-1 truncate">{auth.user?.email ?? '—'}</p>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 bg-sand-50/90 backdrop-blur border-b border-ink-100">
          <div className="px-5 sm:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-ink-100"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <p className="text-sm text-ink-500">
                Dashboard <span className="mx-2 text-ink-300">/</span>{' '}
                <span className="text-ink-900 font-semibold">
                  {NAV.find((n) => (n.end ? n.to === location.pathname : location.pathname.startsWith(n.to)))?.label ?? 'Overview'}
                </span>
              </p>
            </div>
            <div className="text-xs text-ink-500 hidden sm:block">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        <main className="px-5 sm:px-8 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
