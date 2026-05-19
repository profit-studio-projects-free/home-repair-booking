import { useEffect, useState } from 'react';
import { Building2, Check, Loader2, Save, Settings as SettingsIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BusinessSettings } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';

interface FormState {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: string;
  booking_notice_hours: string;
}

const EMPTY: FormState = {
  business_name: 'HomeCraft',
  business_email: 'hello@homecraft.com',
  business_phone: '(555) 123-4567',
  business_address: '440 Maple Avenue, Suite 12, Austin, TX 78701',
  slot_interval_minutes: '30',
  booking_notice_hours: '2',
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (data) {
          setSettings(data as BusinessSettings);
          setForm({
            business_name: data.business_name ?? '',
            business_email: data.business_email ?? '',
            business_phone: data.business_phone ?? '',
            business_address: data.business_address ?? '',
            slot_interval_minutes: String(data.slot_interval_minutes ?? 30),
            booking_notice_hours: String(data.booking_notice_hours ?? 2),
          });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const payload = {
        business_name: form.business_name.trim(),
        business_email: form.business_email.trim(),
        business_phone: form.business_phone.trim(),
        business_address: form.business_address.trim(),
        slot_interval_minutes: Math.max(5, parseInt(form.slot_interval_minutes, 10) || 30),
        booking_notice_hours: Math.max(0, parseInt(form.booking_notice_hours, 10) || 0),
      };
      if (settings) {
        const { data, error } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', settings.id)
          .select()
          .single();
        if (error) throw error;
        setSettings(data as BusinessSettings);
      } else {
        const { data, error } = await supabase
          .from('business_settings')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setSettings(data as BusinessSettings);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2200);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        icon={<SettingsIcon className="h-5 w-5" />}
        title="Business Settings"
        description="Your company details and booking preferences. These appear on the public website and shape the booking flow."
        action={
          <button onClick={save} disabled={saving || loading} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 p-4 text-sm mb-6 inline-flex items-center gap-2">
          <Check className="h-4 w-4" />
          Settings saved successfully.
        </div>
      )}

      {loading ? (
        <div className="card p-6 space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 rounded-xl bg-ink-50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-10 w-10 rounded-xl bg-ink-50 border border-ink-100 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-ink-700" />
              </span>
              <div>
                <p className="font-display font-semibold text-ink-900">Company profile</p>
                <p className="text-xs text-ink-500 mt-0.5">
                  Used across the public website header, footer, booking confirmation, and emails.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="bn">Company Name</label>
                <input
                  id="bn"
                  className="input"
                  value={form.business_name}
                  onChange={(e) => setForm((f) => ({ ...f, business_name: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="be">Company Email</label>
                <input
                  id="be"
                  type="email"
                  className="input"
                  value={form.business_email}
                  onChange={(e) => setForm((f) => ({ ...f, business_email: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bp">Company Phone</label>
                <input
                  id="bp"
                  className="input"
                  value={form.business_phone}
                  onChange={(e) => setForm((f) => ({ ...f, business_phone: e.target.value }))}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="ba">Company Address</label>
                <input
                  id="ba"
                  className="input"
                  value={form.business_address}
                  onChange={(e) => setForm((f) => ({ ...f, business_address: e.target.value }))}
                />
              </div>
            </div>

            <div className="h-px bg-ink-100 my-8" />

            <div className="flex items-center gap-3 mb-6">
              <span className="h-10 w-10 rounded-xl bg-ink-50 border border-ink-100 flex items-center justify-center">
                <SettingsIcon className="h-5 w-5 text-ink-700" />
              </span>
              <div>
                <p className="font-display font-semibold text-ink-900">Booking preferences</p>
                <p className="text-xs text-ink-500 mt-0.5">
                  These directly affect the available time slots shown to customers.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="si">Slot Interval (minutes)</label>
                <input
                  id="si"
                  type="number"
                  min={5}
                  step={5}
                  className="input"
                  value={form.slot_interval_minutes}
                  onChange={(e) => setForm((f) => ({ ...f, slot_interval_minutes: e.target.value }))}
                />
                <p className="text-xs text-ink-500 mt-1.5">How often a new slot starts within working hours.</p>
              </div>
              <div>
                <label className="label" htmlFor="bh">Booking Notice (hours)</label>
                <input
                  id="bh"
                  type="number"
                  min={0}
                  className="input"
                  value={form.booking_notice_hours}
                  onChange={(e) => setForm((f) => ({ ...f, booking_notice_hours: e.target.value }))}
                />
                <p className="text-xs text-ink-500 mt-1.5">Minimum lead time before a customer can book.</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <p className="font-display font-semibold">Live preview</p>
            <p className="text-xs text-ink-500 mt-0.5">
              This is how customers will see your business info on the public site.
            </p>

            <div className="mt-5 rounded-2xl border border-ink-100 bg-gradient-to-br from-sand-50 to-white p-5">
              <p className="text-xs uppercase tracking-wider text-ember-700 font-semibold">Home Repair Co.</p>
              <p className="font-display font-bold text-xl text-ink-900 mt-1">
                {form.business_name || '—'}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-ink-700">
                <li>
                  <span className="text-ink-400 text-xs uppercase tracking-wider mr-2">Email</span>
                  {form.business_email || '—'}
                </li>
                <li>
                  <span className="text-ink-400 text-xs uppercase tracking-wider mr-2">Phone</span>
                  {form.business_phone || '—'}
                </li>
                <li>
                  <span className="text-ink-400 text-xs uppercase tracking-wider mr-2">Address</span>
                  {form.business_address || '—'}
                </li>
              </ul>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Stat label="Slot interval" value={`${form.slot_interval_minutes || 0} min`} />
              <Stat label="Booking notice" value={`${form.booking_notice_hours || 0} hr`} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-ink-50 border border-ink-100 p-3">
      <p className="text-[10px] uppercase tracking-wider text-ink-500 font-semibold">{label}</p>
      <p className="text-sm font-semibold text-ink-900 mt-1">{value}</p>
    </div>
  );
}
