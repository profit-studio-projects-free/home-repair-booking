import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Loader2,
  Mail,
  MoreVertical,
  Phone,
  Search,
  StickyNote,
  XCircle,
  Clock,
  RefreshCcw,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Appointment, AppointmentStatus, Service } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { prettyDate, prettyTime } from '../../lib/format';

const STATUSES: { key: AppointmentStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Appointment | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [a, s] = await Promise.all([
        supabase.from('appointments').select('*').order('appointment_date', { ascending: false }),
        supabase.from('services').select('*'),
      ]);
      if (a.error) throw a.error;
      if (s.error) throw s.error;
      setAppointments((a.data ?? []) as Appointment[]);
      setServices((s.data ?? []) as Service[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const serviceMap = useMemo(
    () => Object.fromEntries(services.map((s) => [s.id, s])),
    [services]
  );

  const filtered = useMemo(() => {
    let list = appointments;
    if (filter !== 'all') list = list.filter((a) => a.status === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (serviceMap[a.service_id]?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }, [appointments, filter, query, serviceMap]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      if (active?.id === id) setActive({ ...active, status });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const all = appointments.length;
    const map: Record<string, number> = { all };
    for (const s of ['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]) {
      map[s] = appointments.filter((a) => a.status === s).length;
    }
    return map;
  }, [appointments]);

  return (
    <div>
      <PageHeader
        icon={<CalendarClock className="h-5 w-5" />}
        title="Appointments"
        description="Manage incoming bookings — confirm, complete, or cancel as your day unfolds."
        action={
          <button onClick={load} className="btn-outline">
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="card">
        <div className="px-5 py-4 border-b border-ink-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => {
              const active = filter === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => setFilter(s.key)}
                  className={`text-xs font-medium px-3 py-2 rounded-xl border transition ${
                    active
                      ? 'bg-ink-900 text-white border-ink-900 shadow-soft'
                      : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300'
                  }`}
                >
                  {s.label}
                  <span
                    className={`ml-2 inline-flex items-center justify-center min-w-[20px] h-5 text-[10px] font-semibold rounded-full px-1.5 ${
                      active ? 'bg-white/15 text-white' : 'bg-ink-100 text-ink-600'
                    }`}
                  >
                    {counts[s.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
            <input
              className="input pl-9"
              placeholder="Search by name, email, phone…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-ink-50 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-14 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-ink-100 text-ink-500 flex items-center justify-center">
              <CalendarClock className="h-6 w-6" />
            </div>
            <p className="mt-3 font-semibold text-ink-900">No appointments match</p>
            <p className="text-sm text-ink-500 mt-1">Try a different filter or clear your search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-ink-500 bg-ink-50/50">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Date & time</th>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-ink-50/40 transition">
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-ink-900">{a.full_name}</p>
                      {a.notes && (
                        <p className="text-xs text-ink-500 mt-1 max-w-[24ch] truncate inline-flex items-center gap-1">
                          <StickyNote className="h-3 w-3" />
                          {a.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="text-ink-800">{serviceMap[a.service_id]?.name ?? '—'}</p>
                      <p className="text-xs text-ink-500 mt-1">
                        {serviceMap[a.service_id]?.duration_minutes ?? 0} min
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="text-ink-800">{prettyDate(a.appointment_date)}</p>
                      <p className="text-xs text-ink-500 mt-1">
                        {prettyTime(a.start_time)} – {prettyTime(a.end_time)}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="text-ink-700 inline-flex items-center gap-1.5 text-xs">
                        <Phone className="h-3 w-3" />
                        {a.phone}
                      </p>
                      <p className="text-ink-700 inline-flex items-center gap-1.5 text-xs mt-1">
                        <Mail className="h-3 w-3" />
                        {a.email}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-4 align-top text-right">
                      <div className="inline-flex items-center gap-1">
                        {a.status !== 'confirmed' && (
                          <ActionBtn
                            label="Confirm"
                            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            disabled={updatingId === a.id}
                            onClick={() => updateStatus(a.id, 'confirmed')}
                          />
                        )}
                        {a.status !== 'completed' && (
                          <ActionBtn
                            label="Complete"
                            icon={<Clock className="h-3.5 w-3.5" />}
                            disabled={updatingId === a.id}
                            onClick={() => updateStatus(a.id, 'completed')}
                          />
                        )}
                        {a.status !== 'cancelled' && (
                          <ActionBtn
                            label="Cancel"
                            tone="danger"
                            icon={<XCircle className="h-3.5 w-3.5" />}
                            disabled={updatingId === a.id}
                            onClick={() => updateStatus(a.id, 'cancelled')}
                          />
                        )}
                        <button
                          onClick={() => setActive(a)}
                          className="h-8 w-8 rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-100 inline-flex items-center justify-center"
                          aria-label="More"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details modal */}
      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title="Appointment details"
        description={active ? `${active.full_name} · ${prettyDate(active.appointment_date)}` : ''}
        size="lg"
        footer={
          active && (
            <>
              <button
                disabled={updatingId === active.id || active.status === 'cancelled'}
                onClick={() => updateStatus(active.id, 'cancelled')}
                className="btn-ghost text-red-600 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" />
                Cancel
              </button>
              <button
                disabled={updatingId === active.id || active.status === 'completed'}
                onClick={() => updateStatus(active.id, 'completed')}
                className="btn-outline"
              >
                <Clock className="h-4 w-4" />
                Mark complete
              </button>
              <button
                disabled={updatingId === active.id || active.status === 'confirmed'}
                onClick={() => updateStatus(active.id, 'confirmed')}
                className="btn-primary"
              >
                {updatingId === active.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Confirm
              </button>
            </>
          )
        }
      >
        {active && (
          <div className="grid sm:grid-cols-2 gap-5 text-sm">
            <DetailRow label="Customer" value={active.full_name} />
            <DetailRow label="Status" value={<StatusBadge status={active.status} />} />
            <DetailRow label="Service" value={serviceMap[active.service_id]?.name ?? '—'} />
            <DetailRow
              label="Duration"
              value={`${serviceMap[active.service_id]?.duration_minutes ?? 0} min`}
            />
            <DetailRow label="Date" value={prettyDate(active.appointment_date)} />
            <DetailRow
              label="Time"
              value={`${prettyTime(active.start_time)} – ${prettyTime(active.end_time)}`}
            />
            <DetailRow label="Email" value={active.email} />
            <DetailRow label="Phone" value={active.phone} />
            {active.notes && (
              <div className="sm:col-span-2">
                <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-1.5">Notes</p>
                <p className="text-ink-800 bg-ink-50 rounded-xl border border-ink-100 p-3 whitespace-pre-wrap">
                  {active.notes}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-1">{label}</p>
      <div className="text-ink-900 font-medium">{value}</div>
    </div>
  );
}

function ActionBtn({
  label,
  icon,
  onClick,
  disabled,
  tone = 'default',
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}) {
  const classes =
    tone === 'danger'
      ? 'border-red-200 text-red-600 hover:bg-red-50'
      : 'border-ink-200 text-ink-700 hover:bg-ink-100';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition disabled:opacity-50 ${classes}`}
    >
      {icon}
      {label}
    </button>
  );
}
