import type { AppointmentStatus } from '../../types/database';

const MAP: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'Confirmed', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Cancelled', className: 'bg-red-50 text-red-700 border-red-200' },
  completed: { label: 'Completed', className: 'bg-ink-100 text-ink-700 border-ink-200' },
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  const cfg = MAP[status] ?? MAP.pending;
  return (
    <span className={`badge border ${cfg.className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}
