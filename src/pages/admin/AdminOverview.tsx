import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  LayoutGrid,
  PhoneCall,
  Wrench,
  XCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Appointment, Service } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import { prettyTime, shortDate } from '../../lib/format';

interface State {
  appointments: Appointment[];
  services: Service[];
  loading: boolean;
  error: string | null;
}

export default function AdminOverview() {
  const [state, setState] = useState<State>({
    appointments: [],
    services: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [apptRes, svcRes] = await Promise.all([
          supabase.from('appointments').select('*').order('appointment_date', { ascending: true }),
          supabase.from('services').select('*'),
        ]);
        if (apptRes.error) throw apptRes.error;
        if (svcRes.error) throw svcRes.error;
        setState({
          appointments: (apptRes.data ?? []) as Appointment[],
          services: (svcRes.data ?? []) as Service[],
          loading: false,
          error: null,
        });
      } catch (e) {
        setState((s) => ({
          ...s,
          loading: false,
          error: e instanceof Error ? e.message : 'Failed to load overview',
        }));
      }
    };
    void load();
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = state.appointments
    .filter(
      (a) =>
        a.appointment_date >= today &&
        (a.status === 'pending' || a.status === 'confirmed')
    )
    .slice(0, 6);

  const stats = {
    upcoming: state.appointments.filter(
      (a) =>
        a.appointment_date >= today &&
        (a.status === 'pending' || a.status === 'confirmed')
    ).length,
    pending: state.appointments.filter((a) => a.status === 'pending').length,
    completed: state.appointments.filter((a) => a.status === 'completed').length,
    activeServices: state.services.filter((s) => s.is_active).length,
  };

  const servicesMap = Object.fromEntries(state.services.map((s) => [s.id, s]));

  return (
    <div>
      <PageHeader
        icon={<LayoutGrid className="h-5 w-5" />}
        title="Overview"
        description="A quick read on bookings, pending requests, and the health of your repair calendar."
        action={
          <Link to="/admin/appointments" className="btn-primary">
            View appointments
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {state.error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6">
          {state.error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric
          label="Upcoming"
          value={stats.upcoming}
          tone="navy"
          icon={<CalendarClock className="h-5 w-5" />}
          hint="Confirmed & pending"
        />
        <Metric
          label="Pending"
          value={stats.pending}
          tone="amber"
          icon={<Clock className="h-5 w-5" />}
          hint="Awaiting confirmation"
        />
        <Metric
          label="Completed"
          value={stats.completed}
          tone="emerald"
          icon={<CheckCircle2 className="h-5 w-5" />}
          hint="All-time completed visits"
        />
        <Metric
          label="Active services"
          value={stats.activeServices}
          tone="ember"
          icon={<Wrench className="h-5 w-5" />}
          hint="Visible on public site"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 card">
          <div className="px-6 py-5 border-b border-ink-100 flex items-center justify-between">
            <div>
              <p className="font-display font-semibold">Upcoming appointments</p>
              <p className="text-xs text-ink-500 mt-1">Confirmed and pending visits, soonest first.</p>
            </div>
            <Link to="/admin/appointments" className="text-xs font-semibold text-ink-700 hover:text-ink-900 flex items-center gap-1">
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {state.loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 rounded-xl bg-ink-50 animate-pulse" />
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck2 className="h-6 w-6" />}
              title="No upcoming visits"
              description="When new bookings come in, you'll see them here."
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {upcoming.map((a) => (
                <li key={a.id} className="px-6 py-4 flex items-center gap-4">
                  <div className="h-11 w-11 rounded-xl bg-ember-50 text-ember-700 flex flex-col items-center justify-center border border-ember-100">
                    <span className="text-[10px] uppercase font-semibold tracking-wider leading-none">
                      {new Date(a.appointment_date).toLocaleString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-base font-bold leading-tight">
                      {a.appointment_date.slice(-2)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink-900 truncate">{a.full_name}</p>
                    <p className="text-xs text-ink-500 truncate">
                      {servicesMap[a.service_id]?.name ?? 'Service'} ·{' '}
                      {prettyTime(a.start_time)} – {prettyTime(a.end_time)}
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-xs text-ink-500">
                    <PhoneCall className="h-3.5 w-3.5" />
                    {a.phone}
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="px-6 py-5 border-b border-ink-100">
            <p className="font-display font-semibold">Recent activity</p>
            <p className="text-xs text-ink-500 mt-1">Latest booking events.</p>
          </div>
          {state.loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 rounded-xl bg-ink-50 animate-pulse" />
              ))}
            </div>
          ) : state.appointments.length === 0 ? (
            <EmptyState
              icon={<Activity className="h-6 w-6" />}
              title="No activity yet"
              description="Once your first booking arrives, it'll show up here."
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {state.appointments
                .slice()
                .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
                .slice(0, 6)
                .map((a) => (
                  <li key={a.id} className="px-6 py-4 flex items-center gap-3">
                    <span className="h-8 w-8 rounded-full bg-ink-100 text-ink-700 flex items-center justify-center">
                      {a.status === 'cancelled' ? <XCircle className="h-4 w-4" /> : <CalendarCheck2 className="h-4 w-4" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-ink-900 font-medium truncate">{a.full_name}</p>
                      <p className="text-xs text-ink-500 truncate">
                        {servicesMap[a.service_id]?.name ?? 'Service'} · {shortDate(a.appointment_date)}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
  tone,
  hint,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  tone: 'navy' | 'amber' | 'emerald' | 'ember';
  hint?: string;
}) {
  const tones: Record<string, string> = {
    navy: 'from-navy-50 to-white text-navy-700 border-navy-100',
    amber: 'from-amber-50 to-white text-amber-700 border-amber-100',
    emerald: 'from-emerald-50 to-white text-emerald-700 border-emerald-100',
    ember: 'from-ember-50 to-white text-ember-700 border-ember-100',
  };
  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${tones[tone]} p-5`}>
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-wider font-semibold text-ink-500">{label}</p>
        <span className="h-9 w-9 rounded-xl bg-white border border-ink-100 shadow-soft flex items-center justify-center">
          {icon}
        </span>
      </div>
      <p className="font-display font-bold text-3xl text-ink-900 mt-3">{value}</p>
      {hint && <p className="text-xs text-ink-500 mt-1">{hint}</p>}
    </div>
  );
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-ink-100 text-ink-500 flex items-center justify-center">
        {icon}
      </div>
      <p className="mt-3 font-semibold text-ink-900">{title}</p>
      <p className="text-sm text-ink-500 mt-1">{description}</p>
    </div>
  );
}
