import { useEffect, useState } from 'react';
import { CalendarX2, Loader2, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BlockedDate } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';
import { prettyDate } from '../../lib/format';

export default function AdminBlockedDates() {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .select('*')
        .order('blocked_date');
      if (error) throw error;
      setItems((data ?? []) as BlockedDate[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load blocked dates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const add = async () => {
    if (!date) return;
    setSaving(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .insert({ blocked_date: date, reason: reason.trim() || null })
        .select()
        .single();
      if (error) throw error;
      setItems((list) => [...list, data as BlockedDate].sort((a, b) => a.blocked_date.localeCompare(b.blocked_date)));
      setDate('');
      setReason('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add blocked date');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setRemovingId(id);
    try {
      const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
      if (error) throw error;
      setItems((list) => list.filter((x) => x.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove');
    } finally {
      setRemovingId(null);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = items.filter((i) => i.blocked_date >= today);
  const past = items.filter((i) => i.blocked_date < today);

  return (
    <div>
      <PageHeader
        icon={<CalendarX2 className="h-5 w-5" />}
        title="Blocked Dates"
        description="Days you're not taking bookings — holidays, off-site days, or maintenance windows."
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 card p-6 h-fit">
          <p className="font-display font-semibold">Block a new date</p>
          <p className="text-xs text-ink-500 mt-1">
            Once added, this date won't appear as bookable on the public site.
          </p>
          <div className="mt-5 space-y-3">
            <div>
              <label className="label" htmlFor="bd-date">Date</label>
              <input
                id="bd-date"
                type="date"
                className="input"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="bd-reason">Reason (optional)</label>
              <input
                id="bd-reason"
                className="input"
                placeholder="e.g. Team training day"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <button onClick={add} disabled={!date || saving} className="btn-primary w-full justify-center">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add blocked date
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="px-6 py-4 border-b border-ink-100">
              <p className="font-display font-semibold">Upcoming</p>
              <p className="text-xs text-ink-500 mt-1">Dates currently blocking new bookings.</p>
            </div>
            {loading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-xl bg-ink-50 animate-pulse" />
                ))}
              </div>
            ) : upcoming.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-ink-500">No upcoming blocked dates.</p>
              </div>
            ) : (
              <ul className="divide-y divide-ink-100">
                {upcoming.map((b) => (
                  <li key={b.id} className="px-6 py-4 flex items-center gap-4">
                    <div className="h-11 w-11 rounded-xl bg-red-50 text-red-600 border border-red-100 flex flex-col items-center justify-center">
                      <span className="text-[10px] uppercase font-semibold tracking-wider leading-none">
                        {new Date(b.blocked_date).toLocaleString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-base font-bold leading-tight">{b.blocked_date.slice(-2)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink-900">{prettyDate(b.blocked_date)}</p>
                      <p className="text-xs text-ink-500">{b.reason ?? 'No reason provided'}</p>
                    </div>
                    <button
                      onClick={() => remove(b.id)}
                      disabled={removingId === b.id}
                      className="btn-ghost !px-2.5 !py-2 text-red-600 hover:bg-red-50"
                    >
                      {removingId === b.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {past.length > 0 && (
            <div className="card">
              <div className="px-6 py-4 border-b border-ink-100">
                <p className="font-display font-semibold text-ink-500">Past</p>
                <p className="text-xs text-ink-400 mt-1">Older blocked dates (kept for record).</p>
              </div>
              <ul className="divide-y divide-ink-100">
                {past.slice(-6).map((b) => (
                  <li key={b.id} className="px-6 py-3 flex items-center gap-4 text-sm text-ink-500">
                    <span className="font-medium">{prettyDate(b.blocked_date)}</span>
                    <span className="text-xs">{b.reason ?? '—'}</span>
                    <button
                      onClick={() => remove(b.id)}
                      className="ml-auto text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
