import { Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import type { Service } from '../../types/database';
import { currency, formatDuration } from '../../lib/format';
import { imageForService } from '../../lib/serviceImages';

interface Props {
  services: Service[];
  loading: boolean;
  onBook: () => void;
}

export default function Services({ services, loading, onBook }: Props) {
  return (
    <section className="section bg-sand-50 relative">
      <div className="container-page">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              Repair services
            </span>
            <h2 className="heading-lg mt-3 text-balance">
              Trusted home repair, scheduled in minutes.
            </h2>
            <p className="text-ink-600 mt-4 text-pretty">
              Every service below is performed by a licensed repair technician on our local team. Pick the service that
              fits your home, then pick a time that works for you.
            </p>
          </div>
          <button onClick={onBook} className="btn-primary self-start lg:self-end">
            Schedule your service
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-3xl bg-white border border-ink-100 overflow-hidden">
                <div className="h-44 bg-ink-100 animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-1/2 bg-ink-100 rounded animate-pulse" />
                  <div className="h-3 w-full bg-ink-100 rounded animate-pulse" />
                  <div className="h-3 w-3/4 bg-ink-100 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <EmptyServices onBook={onBook} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, idx) => (
              <ServiceCard key={s.id} service={s} index={idx} onBook={onBook} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  onBook,
  index,
}: {
  service: Service;
  onBook: () => void;
  index: number;
}) {
  const img = imageForService(service.name);
  return (
    <article
      className="group relative rounded-3xl bg-white border border-ink-100 overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-0.5 flex flex-col animate-fade-in-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={img.src}
          alt={img.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/30 to-transparent" />
        <div className="absolute top-4 left-4">
          <span className="badge bg-white/90 backdrop-blur text-ink-700 border border-white">
            <Clock className="h-3 w-3" />
            {formatDuration(service.duration_minutes)}
          </span>
        </div>
        <div className="absolute top-4 right-4">
          <span className="badge bg-ink-900/90 backdrop-blur text-white">
            {currency(service.price)}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-xl text-ink-900">{service.name}</h3>
        {service.description && (
          <p className="text-sm text-ink-600 mt-2 line-clamp-3">{service.description}</p>
        )}

        <div className="mt-6 pt-5 border-t border-ink-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold">From</span>
            <span className="font-display text-lg font-bold text-ink-900">{currency(service.price)}</span>
          </div>
          <button onClick={onBook} className="btn-outline !px-4 !py-2 text-xs group/btn">
            Book repair
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function EmptyServices({ onBook }: { onBook: () => void }) {
  return (
    <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-12 text-center">
      <p className="text-ink-700 font-semibold">Services are being prepared.</p>
      <p className="text-ink-500 text-sm mt-2">
        Once the team publishes services from the dashboard, they'll appear here automatically.
      </p>
      <button onClick={onBook} className="btn-outline mt-6">
        Contact us
      </button>
    </div>
  );
}
