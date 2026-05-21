import { ArrowRight, BadgeCheck, ShieldCheck, Star, Calendar } from 'lucide-react';

interface Props {
  businessName: string;
  onBook: () => void;
  onServices: () => void;
}

export default function Hero({ businessName, onBook, onServices }: Props) {
  return (
    <section className="relative overflow-hidden">
      {/* Background mesh + grid */}
      <div className="absolute inset-0 bg-mesh" />
      <div className="absolute inset-0 bg-grid-soft [background-size:42px_42px] opacity-[0.45] mask-fade-b" />
      <div className="absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full bg-ember-200/40 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-[420px] w-[420px] rounded-full bg-navy-200/50 blur-3xl" />

      <div className="container-page relative pt-12 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left text */}
          <div className="lg:col-span-7 animate-fade-in-up">
            <span className="chip">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Now booking next-week appointments
            </span>

            <h1 className="heading-xl mt-5 text-balance">
              Fast, reliable home repairs{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-navy-900">you can book online.</span>
                <span className="absolute inset-x-0 bottom-1 h-3 bg-ember-200/80 -z-0 rounded-sm" />
              </span>
            </h1>

            <p className="mt-6 text-lg text-ink-600 max-w-xl text-pretty">
              {businessName} sends background-checked repair technicians for plumbing, electrical, drywall, paint,
              furniture assembly, and routine home maintenance. Honest pricing, careful work, and a polished customer experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={onBook} className="btn-accent">
                Book your repair
                <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={onServices} className="btn-outline">
                Browse services
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl">
              <Stat icon={<Star className="h-4 w-4" />} label="Avg. rating" value="4.9 / 5.0" />
              <Stat icon={<ShieldCheck className="h-4 w-4" />} label="Background-checked" value="Every technician" />
              <Stat icon={<BadgeCheck className="h-4 w-4" />} label="Workmanship" value="30-day guarantee" />
            </div>
          </div>

          {/* Right visual */}
          <div className="lg:col-span-5 relative animate-fade-in-up [animation-delay:120ms]">
            <div className="relative">
              <div className="absolute -top-6 -left-6 h-24 w-24 rounded-2xl border-4 border-ember-300/60 -z-10" />
              <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-2xl bg-navy-100/70 -z-10" />

              <div className="relative rounded-[28px] overflow-hidden shadow-lift ring-1 ring-ink-200/60 bg-white">
                <img
                  src="https://fundszap.com/home-repair-project/hero.jpg"
                  alt="Repair technician installing an electrical fixture on a modern wood-clad home exterior"
                  className="h-[520px] w-full object-cover object-center"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />

                {/* Floating booking pill */}
                <div className="absolute left-5 right-5 bottom-5 sm:left-6 sm:right-6 sm:bottom-6">
                  <div className="rounded-2xl bg-white/95 backdrop-blur shadow-card border border-white p-4 flex items-center gap-4">
                    <div className="h-11 w-11 rounded-xl bg-ember-100 text-ember-700 flex items-center justify-center">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-wider text-ink-500 font-semibold">Next available</p>
                      <p className="text-sm font-semibold text-ink-900">Tomorrow · 9:30 AM – 12:00 PM</p>
                    </div>
                    <button onClick={onBook} className="btn-primary !px-4 !py-2 text-xs">
                      Reserve
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating credentials card */}
              <div className="hidden sm:block absolute -left-10 top-8 w-56 rounded-2xl bg-white/95 backdrop-blur border border-ink-100 shadow-card p-4">
                <div className="flex items-center gap-2 text-xs text-ink-500 font-medium uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Insured & licensed
                </div>
                <p className="mt-2 text-sm text-ink-800 font-semibold">
                  Workmanship covered by a 30-day repair guarantee.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { k: 'Same-week scheduling', v: 'Most repairs booked within 3 days' },
            { k: 'Up-front pricing', v: 'No surprise costs at the door' },
            { k: 'Tidy work', v: 'We respect your home and clean up' },
            { k: 'Real humans', v: 'Local team — not a call center' },
          ].map((t) => (
            <div key={t.k} className="rounded-2xl border border-ink-100 bg-white/70 backdrop-blur p-5">
              <p className="text-sm font-semibold text-ink-900">{t.k}</p>
              <p className="text-xs text-ink-500 mt-1">{t.v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="h-9 w-9 rounded-xl bg-white/80 backdrop-blur border border-ink-100 text-ember-700 flex items-center justify-center shadow-soft">
        {icon}
      </span>
      <div>
        <p className="text-xs text-ink-500">{label}</p>
        <p className="text-sm font-semibold text-ink-900">{value}</p>
      </div>
    </div>
  );
}
