import { useEffect, useState } from 'react';
import { CircleDot, Loader2, Pencil, Plus, Power, PowerOff, Wrench } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Service } from '../../types/database';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import { currency, formatDuration } from '../../lib/format';
import { imageForService } from '../../lib/serviceImages';

interface FormState {
  name: string;
  description: string;
  duration_minutes: string;
  price: string;
  is_active: boolean;
}

const EMPTY: FormState = {
  name: '',
  description: '',
  duration_minutes: '60',
  price: '120',
  is_active: true,
};

export default function AdminServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      setServices((data ?? []) as Service[]);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setForm(EMPTY);
    setEditing(null);
    setCreating(true);
  };
  const openEdit = (s: Service) => {
    setEditing(s);
    setCreating(false);
    setForm({
      name: s.name,
      description: s.description ?? '',
      duration_minutes: String(s.duration_minutes),
      price: String(s.price),
      is_active: s.is_active,
    });
  };
  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() ? form.description.trim() : null,
        duration_minutes: Math.max(5, parseInt(form.duration_minutes, 10) || 0),
        price: Math.max(0, parseFloat(form.price) || 0),
        is_active: form.is_active,
      };

      if (editing) {
        const { error } = await supabase.from('services').update(payload).eq('id', editing.id);
        if (error) throw error;
        setServices((list) =>
          list.map((s) => (s.id === editing.id ? { ...s, ...payload } : s))
        );
      } else {
        const { data, error } = await supabase.from('services').insert(payload).select().single();
        if (error) throw error;
        setServices((list) => [...list, data as Service]);
      }
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s: Service) => {
    setTogglingId(s.id);
    try {
      const next = !s.is_active;
      const { error } = await supabase.from('services').update({ is_active: next }).eq('id', s.id);
      if (error) throw error;
      setServices((list) => list.map((x) => (x.id === s.id ? { ...x, is_active: next } : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update service');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        icon={<Wrench className="h-5 w-5" />}
        title="Services"
        description="Add, edit, activate, or deactivate repair services. Inactive services stay here but are hidden from the public booking page."
        action={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New service
          </button>
        }
      />

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 p-4 text-sm mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 rounded-3xl bg-white border border-ink-100 animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-14 text-center">
          <p className="font-semibold text-ink-900">No services yet</p>
          <p className="text-sm text-ink-500 mt-1">
            Create your first service so it appears on the public booking page.
          </p>
          <button onClick={openCreate} className="btn-primary mt-6">
            <Plus className="h-4 w-4" />
            Add a service
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s) => {
            const img = imageForService(s.name);
            return (
              <div
                key={s.id}
                className={`rounded-3xl border bg-white overflow-hidden shadow-soft transition flex flex-col ${
                  s.is_active ? 'border-ink-100' : 'border-ink-200 opacity-80'
                }`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img src={img.src} alt={img.alt} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/30 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`badge ${
                        s.is_active
                          ? 'bg-emerald-500/95 text-white'
                          : 'bg-ink-900/85 text-ink-100'
                      }`}
                    >
                      <CircleDot className="h-3 w-3" />
                      {s.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display font-semibold text-ink-900">{s.name}</h3>
                  {s.description && (
                    <p className="text-sm text-ink-600 mt-2 line-clamp-3">{s.description}</p>
                  )}

                  <div className="mt-auto pt-5 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-ink-50 border border-ink-100 p-3">
                      <p className="text-ink-500 uppercase tracking-wider font-semibold">Duration</p>
                      <p className="font-semibold text-ink-900 mt-1">
                        {formatDuration(s.duration_minutes)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-ink-50 border border-ink-100 p-3">
                      <p className="text-ink-500 uppercase tracking-wider font-semibold">Price</p>
                      <p className="font-semibold text-ink-900 mt-1">{currency(s.price)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button onClick={() => openEdit(s)} className="btn-outline !px-3 !py-2 text-xs">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      disabled={togglingId === s.id}
                      onClick={() => toggleActive(s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition ${
                        s.is_active
                          ? 'border-ink-200 text-ink-700 hover:bg-ink-100'
                          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {togglingId === s.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : s.is_active ? (
                        <PowerOff className="h-3.5 w-3.5" />
                      ) : (
                        <Power className="h-3.5 w-3.5" />
                      )}
                      {s.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={creating || !!editing}
        onClose={close}
        title={editing ? 'Edit service' : 'New service'}
        description={
          editing
            ? 'Update the name, price, duration, or status.'
            : 'Create a service that will appear on the public booking page.'
        }
        size="md"
        footer={
          <>
            <button onClick={close} className="btn-ghost">
              Cancel
            </button>
            <button onClick={save} disabled={saving || !form.name.trim()} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? 'Save changes' : 'Create service'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="svc-name">Service name</label>
            <input
              id="svc-name"
              className="input"
              placeholder="e.g. Plumbing Repair Visit"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="label" htmlFor="svc-desc">Description</label>
            <textarea
              id="svc-desc"
              rows={3}
              className="input resize-none"
              placeholder="What's included? When is it a fit?"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="svc-dur">Duration (minutes)</label>
              <input
                id="svc-dur"
                type="number"
                min={5}
                step={5}
                className="input"
                value={form.duration_minutes}
                onChange={(e) => setForm((f) => ({ ...f, duration_minutes: e.target.value }))}
              />
            </div>
            <div>
              <label className="label" htmlFor="svc-price">Price (USD)</label>
              <input
                id="svc-price"
                type="number"
                min={0}
                step={1}
                className="input"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </div>
          </div>
          <label className="flex items-center justify-between rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 cursor-pointer">
            <span>
              <p className="text-sm font-semibold text-ink-900">Active</p>
              <p className="text-xs text-ink-500">Visible on the public booking page when active.</p>
            </span>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-5 w-9 appearance-none rounded-full bg-ink-300 relative cursor-pointer transition-colors checked:bg-emerald-500
                before:content-[''] before:absolute before:top-0.5 before:left-0.5 before:h-4 before:w-4 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-4"
            />
          </label>
        </div>
      </Modal>
    </div>
  );
}
