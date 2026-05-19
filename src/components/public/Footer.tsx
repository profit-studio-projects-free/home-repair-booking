import { Mail, MapPin, Phone, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BusinessSettings } from '../../types/database';

interface Props {
  settings: BusinessSettings | null;
}

export default function Footer({ settings }: Props) {
  const name = settings?.business_name ?? 'HomeCraft';
  return (
    <footer className="relative bg-ink-950 text-ink-200 mt-12">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-ember-400/40 to-transparent" />
      <div className="container-page py-16">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-ember-400 to-ember-600 flex items-center justify-center">
                <Wrench className="h-5 w-5 text-ink-950" />
              </span>
              <div>
                <p className="font-display font-bold text-white text-lg">{name}</p>
                <p className="text-[11px] tracking-[0.18em] uppercase text-ink-400">Home Repair Co.</p>
              </div>
            </div>
            <p className="mt-5 text-sm text-ink-400 max-w-md">
              Premium home repair for the home you live in. Licensed technicians, honest pricing, and a polished customer experience —
              from your first call to the final inspection.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Licensed</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Insured</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">30-day workmanship</span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs uppercase tracking-wider text-ink-400 font-semibold mb-4">Services</p>
            <ul className="space-y-2 text-sm">
              <li>General Handyman Visit</li>
              <li>Plumbing Repair</li>
              <li>Electrical Repair</li>
              <li>Drywall & Paint Repair</li>
              <li>Furniture Assembly</li>
              <li>Home Repair Consultation</li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-xs uppercase tracking-wider text-ink-400 font-semibold mb-4">Get in touch</p>
            <ul className="space-y-3 text-sm">
              {settings?.business_address && (
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-ember-400 mt-0.5" />
                  <span>{settings.business_address}</span>
                </li>
              )}
              {settings?.business_phone && (
                <li className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-ember-400 mt-0.5" />
                  <a href={`tel:${settings.business_phone}`} className="hover:text-white">
                    {settings.business_phone}
                  </a>
                </li>
              )}
              {settings?.business_email && (
                <li className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-ember-400 mt-0.5" />
                  <a href={`mailto:${settings.business_email}`} className="hover:text-white">
                    {settings.business_email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} {name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-ink-400">
            <Link to="/admin" className="hover:text-white">Admin</Link>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
