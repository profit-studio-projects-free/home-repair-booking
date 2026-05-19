import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MailCheck,
  PhoneCall,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import type { Service } from '../../types/database';
import { buildAvailableSlots, slotToInsert, type Slot } from '../../lib/availability';
import { currency, formatDuration, prettyDate, prettyTime } from '../../lib/format';
import { imageForService } from '../../lib/serviceImages';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

type Step = 1 | 2 | 3 | 4;

interface Props {
  data: ReturnType<typeof import('../../hooks/usePublicData').usePublicData>;
}

interface FormState {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

export default function Booking({ data }: Props) {
  const { services, hours, blockedDates, appointments, settings, loading } = data;

  const [step, setStep] = useState<Step>(1);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [form, setForm] = useState<FormState>({ full_name: '', email: '', phone: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<null | {
    service: Service;
    slot: Slot;
    form: FormState;
  }>(null);

  const slots = useMemo(() => {
    if (!service || !date) return [];
    return buildAvailableSlots({
      date,
      service,
      hours,
      blockedDates,
      appointments,
      settings,
    });
  }, [service, date, hours, blockedDates, appointments, settings]);

  const goNext = () => setStep((s) => (Math.min(4, s + 1) as Step));
  const goBack = () => setStep((s) => (Math.max(1, s - 1) as Step));

  const handleReset = () => {
    setStep(1);
    setService(null);
    setDate(null);
    setSlot(null);
    setForm({ full_name: '', email: '', phone: '', notes: '' });
    setConfirmation(null);
    setSubmitError(null);
  };

  const submit = async () => {
    if (!service || !slot) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      // Demo mode: skip the network insert and show the confirmation from
      // local form state. Real Supabase logic below is unchanged.
      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 350));
        setConfirmation({ service, slot, form });
        setStep(4);
        return;
      }

      const insertPayload = {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        service_id: service.id,
        status: 'pending' as const,
        notes: form.notes.trim() ? form.notes.trim() : null,
        ...slotToInsert(slot),
      };
      // IMPORTANT: do NOT chain .select() — public users can insert but not read.
      const { error } = await supabase.from('appointments').insert(insertPayload);
      if (error) throw error;

      setConfirmation({ service, slot, form });
      setStep(4);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not submit your appointment.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-sand-50 via-white to-sand-50" />
      <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-ember-200/40 blur-3xl" />
      <div className="container-page relative">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="eyebrow justify-center">
            <CalendarIcon className="h-3.5 w-3.5" />
            Book your repair
          </span>
          <h2 className="heading-lg mt-3 text-balance">
            Reserve your home repair appointment in 3 quick steps.
          </h2>
          <p className="text-ink-600 mt-4 text-pretty">
            Pick a service, choose a time, and share a few details. We'll confirm by email shortly after.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left: stepper + content */}
          <div className="lg:col-span-8">
            <Stepper step={step} />

            <div className="mt-6 rounded-3xl bg-white border border-ink-100 shadow-card overflow-hidden">
              {step === 1 && (
                <Step1
                  loading={loading}
                  services={services}
                  selected={service}
                  onSelect={(s) => {
                    setService(s);
                    setSlot(null);
                  }}
                />
              )}
              {step === 2 && (
                <Step2
                  service={service}
                  date={date}
                  setDate={setDate}
                  slot={slot}
                  setSlot={setSlot}
                  blockedDates={blockedDates.map((b) => b.blocked_date)}
                  hours={hours}
                  slots={slots}
                  noticeHours={settings?.booking_notice_hours ?? 2}
                />
              )}
              {step === 3 && (
                <Step3
                  form={form}
                  setForm={setForm}
                  submitting={submitting}
                  submitError={submitError}
                  onSubmit={submit}
                />
              )}
              {step === 4 && confirmation && (
                <Step4 confirmation={confirmation} settings={settings} onReset={handleReset} />
              )}

              {step !== 4 && (
                <div className="border-t border-ink-100 px-6 sm:px-8 py-5 flex items-center justify-between bg-ink-50/50">
                  <button onClick={goBack} disabled={step === 1} className="btn-ghost disabled:opacity-40">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  {step < 3 ? (
                    <button
                      onClick={goNext}
                      disabled={
                        (step === 1 && !service) || (step === 2 && (!date || !slot))
                      }
                      className="btn-primary"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={submit}
                      disabled={
                        submitting ||
                        !form.full_name.trim() ||
                        !form.email.trim() ||
                        !form.phone.trim()
                      }
                      className="btn-accent"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting…
                        </>
                      ) : (
                        <>
                          Confirm booking
                          <CheckCircle2 className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: summary */}
          <aside className="lg:col-span-4">
            <Summary
              service={service}
              date={date}
              slot={slot}
              form={form}
              step={step}
              confirmed={step === 4}
            />
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ===================== Stepper ===================== */
function Stepper({ step }: { step: Step }) {
  const labels = ['Service', 'Date & time', 'Your details', 'Confirmation'];
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const done = step > n;
        const active = step === n;
        return (
          <li key={label} className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                done
                  ? 'bg-emerald-600 text-white'
                  : active
                  ? 'bg-ink-900 text-white shadow-lift'
                  : 'bg-ink-100 text-ink-500'
              }`}
            >
              {done ? <CheckCircle2 className="h-4 w-4" /> : n}
            </span>
            <span
              className={`text-xs sm:text-sm font-medium truncate ${
                active ? 'text-ink-900' : done ? 'text-emerald-700' : 'text-ink-500'
              }`}
            >
              {label}
            </span>
            {i < labels.length - 1 && (
              <span
                className={`hidden sm:block flex-1 h-px ${
                  done ? 'bg-emerald-500/60' : 'bg-ink-200'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ===================== Step 1: Service ===================== */
function Step1({
  loading,
  services,
  selected,
  onSelect,
}: {
  loading: boolean;
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="h-10 w-10 rounded-xl bg-ink-900 text-white flex items-center justify-center">
          <Wrench className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display font-semibold text-xl">Select a home repair service</h3>
          <p className="text-sm text-ink-500">All services are performed by a licensed repair technician.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-ink-100 animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <p className="text-sm text-ink-500">No active services right now. Please check back soon.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {services.map((s) => {
            const img = imageForService(s.name);
            const active = selected?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s)}
                className={`group relative text-left rounded-2xl overflow-hidden border transition-all ${
                  active
                    ? 'border-ink-900 ring-2 ring-ink-900/10 shadow-lift'
                    : 'border-ink-100 hover:border-ink-300 hover:shadow-soft'
                }`}
              >
                <div className="flex">
                  <div className="w-28 sm:w-32 shrink-0 relative">
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/0" />
                  </div>
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-ink-900 leading-tight">{s.name}</p>
                      <span className="font-display font-bold text-sm text-ember-700 shrink-0">
                        {currency(s.price)}
                      </span>
                    </div>
                    {s.description && (
                      <p className="text-xs text-ink-500 mt-1 line-clamp-2">{s.description}</p>
                    )}
                    <p className="text-xs text-ink-600 mt-2 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(s.duration_minutes)}
                    </p>
                  </div>
                </div>
                {active && (
                  <span className="absolute top-3 right-3 h-6 w-6 rounded-full bg-ink-900 text-white flex items-center justify-center">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================== Step 2: Date & Time ===================== */
function Step2({
  service,
  date,
  setDate,
  slot,
  setSlot,
  blockedDates,
  hours,
  slots,
  noticeHours,
}: {
  service: Service | null;
  date: Date | null;
  setDate: (d: Date) => void;
  slot: Slot | null;
  setSlot: (s: Slot) => void;
  blockedDates: string[];
  hours: { weekday: number; is_open: boolean }[];
  slots: Slot[];
  noticeHours: number;
}) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const today = startOfDay(new Date());

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    const days: Date[] = [];
    let d = start;
    while (d <= end) {
      days.push(d);
      d = addDays(d, 1);
    }
    return days;
  }, [cursor]);

  const dayIsDisabled = (d: Date) => {
    if (isBefore(d, today)) return true;
    const wd = d.getDay();
    const h = hours.find((x) => x.weekday === wd);
    if (!h || !h.is_open) return true;
    if (blockedDates.includes(format(d, 'yyyy-MM-dd'))) return true;
    return false;
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="h-10 w-10 rounded-xl bg-ink-900 text-white flex items-center justify-center">
          <CalendarIcon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display font-semibold text-xl">Pick a date and time</h3>
          <p className="text-sm text-ink-500">
            Showing availability for {service?.name ?? 'your selected service'}. Allow {noticeHours}h booking notice.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="rounded-2xl border border-ink-100 p-5 bg-gradient-to-br from-white to-sand-50">
          <div className="flex items-center justify-between mb-4">
            <p className="font-display font-semibold text-ink-900">
              {format(cursor, 'MMMM yyyy')}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCursor(addMonths(cursor, -1))}
                disabled={isSameMonth(cursor, today)}
                className="h-8 w-8 rounded-lg border border-ink-100 hover:bg-ink-100 flex items-center justify-center disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCursor(addMonths(cursor, 1))}
                className="h-8 w-8 rounded-lg border border-ink-100 hover:bg-ink-100 flex items-center justify-center"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-wider text-ink-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((d) => {
              const inMonth = isSameMonth(d, cursor);
              const disabled = dayIsDisabled(d);
              const selected = date && isSameDay(d, date);
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => !disabled && setDate(d)}
                  disabled={disabled}
                  className={`relative aspect-square rounded-xl text-sm transition-all ${
                    selected
                      ? 'bg-ink-900 text-white shadow-lift'
                      : disabled
                      ? 'text-ink-300 cursor-not-allowed'
                      : inMonth
                      ? 'text-ink-800 hover:bg-ember-50 hover:text-ember-700'
                      : 'text-ink-300 hover:bg-ink-50'
                  }`}
                >
                  <span className="font-medium">{format(d, 'd')}</span>
                  {!disabled && inMonth && !selected && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-emerald-500/60" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Slots */}
        <div className="rounded-2xl border border-ink-100 p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-display font-semibold text-ink-900">Available times</p>
              <p className="text-xs text-ink-500 mt-1">
                {date ? format(date, 'EEEE, MMMM d') : 'Select a date to see open times'}
              </p>
            </div>
            <Clock className="h-5 w-5 text-ink-300" />
          </div>

          {!date ? (
            <div className="h-40 rounded-xl border border-dashed border-ink-200 flex items-center justify-center text-sm text-ink-400">
              Pick a date from the calendar.
            </div>
          ) : slots.length === 0 ? (
            <div className="h-40 rounded-xl bg-ink-50 flex items-center justify-center text-sm text-ink-500 px-4 text-center">
              No open times that day. Please try another date.
            </div>
          ) : (
            <div className="max-h-72 overflow-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
              {slots.map((s) => {
                const active = slot && s.start.getTime() === slot.start.getTime();
                return (
                  <button
                    key={s.start.toISOString()}
                    onClick={() => setSlot(s)}
                    className={`text-sm font-medium rounded-xl border px-3 py-2.5 transition-all ${
                      active
                        ? 'bg-ink-900 text-white border-ink-900 shadow-lift'
                        : 'bg-white border-ink-200 text-ink-800 hover:border-ink-900 hover:bg-ember-50'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== Step 3: Details ===================== */
function Step3({
  form,
  setForm,
  submitting,
  submitError,
  onSubmit,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  submitting: boolean;
  submitError: string | null;
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="p-6 sm:p-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <span className="h-10 w-10 rounded-xl bg-ink-900 text-white flex items-center justify-center">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display font-semibold text-xl">Your contact details</h3>
          <p className="text-sm text-ink-500">We'll use this to confirm and coordinate the appointment.</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="full_name">Full name</label>
          <input
            id="full_name"
            required
            className="input"
            placeholder="Jordan Avery"
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            disabled={submitting}
          />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone</label>
          <input
            id="phone"
            required
            className="input"
            placeholder="(555) 123-4567"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            disabled={submitting}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            required
            type="email"
            className="input"
            placeholder="you@home.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            disabled={submitting}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="notes">Notes for the technician (optional)</label>
          <textarea
            id="notes"
            rows={4}
            className="input resize-none"
            placeholder="Tell us about the repair — location, parts already on hand, access details, etc."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            disabled={submitting}
          />
        </div>
      </div>

      {submitError && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {submitError}
        </div>
      )}
    </form>
  );
}

/* ===================== Step 4: Confirmation ===================== */
function Step4({
  confirmation,
  settings,
  onReset,
}: {
  confirmation: { service: Service; slot: Slot; form: FormState };
  settings: import('../../types/database').BusinessSettings | null;
  onReset: () => void;
}) {
  const { service, slot, form } = confirmation;
  return (
    <div className="p-8 sm:p-12 text-center">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shadow-soft">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <h3 className="font-display font-bold text-2xl sm:text-3xl mt-5">Your repair is booked.</h3>
      <p className="text-ink-600 mt-3 max-w-md mx-auto">
        Thanks{form.full_name ? `, ${form.full_name.split(' ')[0]}` : ''}! We've received your appointment request and will
        confirm shortly. A reminder email will go out before your service window.
      </p>

      <div className="mt-8 rounded-2xl border border-ink-100 bg-ink-50/70 p-5 text-left max-w-lg mx-auto">
        <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-3">Appointment summary</p>
        <dl className="text-sm space-y-2">
          <Row label="Service" value={service.name} />
          <Row label="Duration" value={formatDuration(service.duration_minutes)} />
          <Row label="Estimated total" value={currency(service.price)} />
          <Row label="Date" value={prettyDate(slot.start.toISOString().slice(0, 10))} />
          <Row label="Time" value={`${prettyTime(slot.start.toTimeString().slice(0, 8))} – ${prettyTime(slot.end.toTimeString().slice(0, 8))}`} />
          <Row label="Name" value={form.full_name} />
          <Row label="Email" value={form.email} />
          <Row label="Phone" value={form.phone} />
          {form.notes && <Row label="Notes" value={form.notes} />}
        </dl>
      </div>

      <div className="mt-6 grid sm:grid-cols-2 gap-3 max-w-lg mx-auto">
        <div className="rounded-2xl border border-ink-100 bg-white p-4 text-left">
          <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold flex items-center gap-2">
            <MailCheck className="h-3.5 w-3.5" />
            Confirmation
          </p>
          <p className="text-sm text-ink-700 mt-1">Watch for an email from {settings?.business_email ?? 'our team'}.</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 text-left">
          <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold flex items-center gap-2">
            <PhoneCall className="h-3.5 w-3.5" />
            Questions?
          </p>
          <p className="text-sm text-ink-700 mt-1">{settings?.business_phone ?? 'Call our service team.'}</p>
        </div>
      </div>

      <div className="mt-8">
        <button onClick={onReset} className="btn-outline">Book another repair</button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-ink-900 font-medium text-right">{value}</dd>
    </div>
  );
}

/* ===================== Summary Sidebar ===================== */
function Summary({
  service,
  date,
  slot,
  form,
  step,
  confirmed,
}: {
  service: Service | null;
  date: Date | null;
  slot: Slot | null;
  form: FormState;
  step: Step;
  confirmed: boolean;
}) {
  useEffect(() => {
    // no-op placeholder if needed for analytics later
  }, [step]);

  const img = service ? imageForService(service.name) : null;

  return (
    <div className="sticky top-24 rounded-3xl bg-ink-900 text-white overflow-hidden shadow-lift">
      <div className="relative h-40">
        {img ? (
          <img src={img.src} alt={img.alt} className="absolute inset-0 h-full w-full object-cover opacity-70" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-navy-800 via-ink-900 to-navy-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-900/70 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5">
          <p className="text-[11px] uppercase tracking-wider text-ember-300 font-semibold">Your booking</p>
          <p className="font-display text-lg font-semibold">
            {service ? service.name : 'Select a service to begin'}
          </p>
        </div>
      </div>

      <div className="p-5 space-y-4 text-sm">
        <SummaryRow label="Service" value={service?.name ?? '—'} />
        <SummaryRow
          label="Duration"
          value={service ? formatDuration(service.duration_minutes) : '—'}
        />
        <SummaryRow
          label="Date"
          value={date ? format(date, 'EEEE, MMM d') : '—'}
        />
        <SummaryRow
          label="Time"
          value={slot ? slot.label : '—'}
        />
        <div className="h-px bg-white/10" />
        <SummaryRow label="Name" value={form.full_name || '—'} />
        <SummaryRow label="Email" value={form.email || '—'} />
        <SummaryRow label="Phone" value={form.phone || '—'} />
        <div className="h-px bg-white/10" />
        <div className="flex items-center justify-between">
          <span className="text-ink-300">Estimated total</span>
          <span className="font-display font-bold text-ember-300">
            {service ? currency(service.price) : '—'}
          </span>
        </div>

        {confirmed && (
          <div className="mt-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 p-3 text-xs">
            Appointment confirmed. We've saved it on our schedule.
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-ink-300">{label}</span>
      <span className="font-medium text-right text-white max-w-[60%] truncate">{value}</span>
    </div>
  );
}
