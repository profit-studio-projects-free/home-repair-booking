import { useEffect, useRef, useState } from 'react';
import { Clock, Loader2, RefreshCcw, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { withTimeout } from '../../lib/timeout';
import type { BusinessHours } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';
import { dayLabel } from '../../lib/format';

const ORDERED = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sat, Sun last
const LOAD_TIMEOUT_MS = 8000;
const SAVE_TIMEOUT_MS = 8000;

const trim = (t: string) => (t && t.length >= 5 ? t.slice(0, 5) : t || '08:00');
const pad = (t: string) => (t && t.length === 5 ? `${t}:00` : t);

const DEFAULT_ROWS = [0, 1, 2, 3, 4, 5, 6].map((wd) => ({
  weekday: wd,
  is_open: wd >= 1 && wd <= 5,
  start_time: '08:00:00',
  end_time: '18:00:00',
}));

export default function AdminHours() {
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  // Only the most-recent load() writes state. Strict-mode double-fire,
  // unmounts, and manual retries all invalidate older runs cleanly.
  const reqIdRef = useRef(0);

  const load = async () => {
    const myId = ++reqIdRef.current;
    const stale = () => reqIdRef.current !== myId;

    setLoading(true);
    setError(null);
    try {
      // 1) Read whatever is there.
      const { data: existing, error: selErr } = await withTimeout(
        supabase.from('business_hours').select('*').order('weekday'),
        LOAD_TIMEOUT_MS,
        'Load business hours'
      );
      if (stale()) return;
      if (selErr) throw selErr;

      let rows = (existing ?? []) as BusinessHours[];

      // 2) If the table is empty, seed safely via upsert. onConflict on
      //    weekday makes this idempotent — repeated runs (e.g. React
      //    strict-mode double-mount in dev, or two tabs) won't conflict
      //    on the UNIQUE(weekday) constraint and won't hang on retries.
      if (rows.length === 0) {
        const { error: upsertErr } = await withTimeout(
          supabase
            .from('business_hours')
            .upsert(DEFAULT_ROWS, { onConflict: 'weekday' }),
          LOAD_TIMEOUT_MS,
          'Seed default business hours'
        );
        if (stale()) return;
        if (upsertErr) throw upsertErr;

        // Re-read so we get canonical rows with their IDs.
        const { data: seeded, error: refetchErr } = await withTimeout(
          supabase.from('business_hours').select('*').order('weekday'),
          LOAD_TIMEOUT_MS,
          'Refresh business hours'
        );
        if (stale()) return;
        if (refetchErr) throw refetchErr;
        rows = (seeded ?? []) as BusinessHours[];
      }

      if (stale()) return;
      setHours(rows);
    } catch (e) {
      if (stale()) return;
      const msg = e instanceof Error ? e.message : 'Failed to load business hours';
      // eslint-disable-next-line no-console
      console.warn('[AdminHours] load error:', msg);
      setError(msg);
    } finally {
      if (!stale()) setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // Invalidate any in-flight load on unmount so its setState writes are skipped.
    return () => {
      reqIdRef.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (id: string, patch: Partial<BusinessHours>) => {
    setHours((list) => list.map((h) => (h.id === id ? { ...h, ...patch } : h)));
    setDirty((d) => ({ ...d, [id]: true }));
  };

  const save = async (h: BusinessHours) => {
    setSavingId(h.id);
    setError(null);
    try {
      const { error: updErr } = await withTimeout(
        supabase
          .from('business_hours')
          .update({
            is_open: h.is_open,
            start_time: pad(h.start_time),
            end_time: pad(h.end_time),
          })
          .eq('id', h.id),
        SAVE_TIMEOUT_MS,
        'Save business hours'
      );
      if (updErr) throw updErr;
      setDirty((d) => ({ ...d, [h.id]: false }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to save';
      // eslint-disable-next-line no-console
      console.warn('[AdminHours] save error:', msg);
      setError(msg);
    } finally {
      setSavingId(null);
    }
  };

  const orderedHours = ORDERED.map((wd) => hours.find((h) => h.weekday === wd)).filter(
    Boolean
  ) as BusinessHours[];

  return (
    <div>
      <PageHeader
        icon={<Clock className="h-5 w-5" />}
        title="Business Hours"
        description="Set your weekly schedule. Changes apply to available booking slots on the public site immediately."
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6 flex items-start justify-between gap-4">
          <span>{error}</span>
          <button
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-14 bg-ink-50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : orderedHours.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-ink-900">No business hours yet</p>
          <p className="text-sm text-ink-500 mt-1">
            Default hours could not be initialized. Click retry, or run the seed in{' '}
            <span className="font-mono">supabase/schema.sql</span>.
          </p>
          <button onClick={() => void load()} className="btn-primary mt-6">
            <RefreshCcw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : (
        <div className="card">
          <ul className="divide-y divide-ink-100">
            {orderedHours.map((h) => (
              <li key={h.id} className="px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-32 shrink-0">
                  <p className="font-display font-semibold text-ink-900">{dayLabel(h.weekday)}</p>
                  <p className="text-xs text-ink-500">
                    {h.is_open ? 'Open for bookings' : 'Closed'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm text-ink-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.is_open}
                      onChange={(e) => update(h.id, { is_open: e.target.checked })}
                      className="h-5 w-9 appearance-none rounded-full bg-ink-300 relative cursor-pointer transition-colors checked:bg-emerald-500
                        before:content-[''] before:absolute before:top-0.5 before:left-0.5 before:h-4 before:w-4 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-4"
                    />
                    <span>{h.is_open ? 'Open' : 'Closed'}</span>
                  </label>
                </div>

                <div className="flex items-center gap-2 flex-1">
                  <div className="flex-1 max-w-[160px]">
                    <p className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-1">From</p>
                    <input
                      type="time"
                      disabled={!h.is_open}
                      value={trim(h.start_time)}
                      onChange={(e) => update(h.id, { start_time: `${e.target.value}:00` })}
                      className="input !py-2 disabled:bg-ink-50 disabled:text-ink-400"
                    />
                  </div>
                  <span className="text-ink-400 pt-5">–</span>
                  <div className="flex-1 max-w-[160px]">
                    <p className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold mb-1">To</p>
                    <input
                      type="time"
                      disabled={!h.is_open}
                      value={trim(h.end_time)}
                      onChange={(e) => update(h.id, { end_time: `${e.target.value}:00` })}
                      className="input !py-2 disabled:bg-ink-50 disabled:text-ink-400"
                    />
                  </div>
                </div>

                <div className="sm:ml-auto">
                  <button
                    onClick={() => save(h)}
                    disabled={!dirty[h.id] || savingId === h.id}
                    className="btn-primary !px-3 !py-2 text-xs disabled:opacity-50"
                  >
                    {savingId === h.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
