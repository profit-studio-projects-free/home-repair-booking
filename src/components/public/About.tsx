import { CheckCircle2, Hammer, ShieldCheck, Sparkles, Wrench, Home } from 'lucide-react';
import type { BusinessSettings } from '../../types/database';

interface Props {
  settings: BusinessSettings | null;
}

export default function About({ settings }: Props) {
  const businessName = settings?.business_name ?? 'HomeCraft';
  return (
    <section className="section relative">
      <div className="absolute inset-0 bg-gradient-to-b from-white to-sand-50" />
      <div className="container-page relative">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left visuals */}
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 rounded-3xl overflow-hidden shadow-card aspect-[4/5]">
                  <img
                    src="https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=1000&q=80"
                    alt="Repair technician inspecting a home repair area with a homeowner"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-4">
                  <div className="rounded-3xl overflow-hidden shadow-card aspect-square">
                    <img
                      src="https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = '1';
                          img.src = 'https://fundszap.com/home-repair-project/General%20Handyman%20Visit.png';
                        }
                      }}
                      alt="Organized home repair toolbox on a clean surface"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="rounded-3xl overflow-hidden shadow-card aspect-[3/4]">
                    <img
                      src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80"
                      alt="Bright modern home interior, tidy and well maintained"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>

              {/* Floating numbers card */}
              <div className="absolute -bottom-6 -right-2 sm:right-6 rounded-2xl bg-ink-900 text-white p-5 shadow-lift max-w-[260px]">
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-ember-500 flex items-center justify-center">
                    <Hammer className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold">12+ years</p>
                    <p className="text-xs text-ink-300">Trusted by local homeowners</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right copy */}
          <div className="lg:col-span-6">
            <span className="eyebrow">
              <Home className="h-3.5 w-3.5" />
              About {businessName}
            </span>
            <h2 className="heading-lg mt-3 text-balance">
              A careful, professional repair team for the home you actually live in.
            </h2>
            <p className="text-ink-600 mt-5 text-pretty">
              We started {businessName} because homeowners deserve a repair experience that feels organized — clear pricing,
              real scheduling, technicians who arrive on time, explain the work, and treat the home like their own. We focus on
              practical fixes, careful inspection, and steady maintenance so small issues never turn into big ones.
            </p>

            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {[
                { icon: <ShieldCheck className="h-4 w-4" />, t: 'Insured & licensed', d: 'Every technician on our team is vetted and insured.' },
                { icon: <Wrench className="h-4 w-4" />, t: 'Skilled trades', d: 'Plumbing, electrical, drywall, paint, assembly, and more.' },
                { icon: <CheckCircle2 className="h-4 w-4" />, t: '30-day workmanship', d: 'If something we fixed has an issue, we come back.' },
                { icon: <Sparkles className="h-4 w-4" />, t: 'Tidy work habits', d: 'We protect floors and clean up before we leave.' },
              ].map((f) => (
                <div key={f.t} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft">
                  <div className="flex items-center gap-3 text-ember-700">
                    <span className="h-9 w-9 rounded-xl bg-ember-50 border border-ember-100 flex items-center justify-center">
                      {f.icon}
                    </span>
                    <p className="font-semibold text-ink-900">{f.t}</p>
                  </div>
                  <p className="text-sm text-ink-600 mt-3">{f.d}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4">
              <Metric value="4,200+" label="Repairs completed" />
              <Metric value="98%" label="Homeowner satisfaction" />
              <Metric value="< 30 min" label="Avg. response time" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-ink-50 border border-ink-100 p-4 text-center">
      <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500 mt-1">{label}</p>
    </div>
  );
}
