import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  demoAppointments,
  demoBlockedDates,
  demoHours,
  demoServices,
  demoSettings,
} from '../lib/demoData';
import type {
  Appointment,
  BlockedDate,
  BusinessHours,
  BusinessSettings,
  Service,
} from '../types/database';

interface PublicData {
  services: Service[];
  hours: BusinessHours[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function usePublicData(): PublicData {
  const [services, setServices] = useState<Service[]>([]);
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);

    // Demo mode: skip every Supabase call and return safe fallback data.
    // The real Supabase logic below is left intact for when env is set.
    if (!isSupabaseConfigured) {
      setServices(demoServices);
      setHours(demoHours);
      setBlockedDates(demoBlockedDates);
      setAppointments(demoAppointments);
      setSettings(demoSettings);
      setLoading(false);
      return;
    }

    try {
      const [svcRes, hoursRes, blockedRes, settingsRes] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('price', { ascending: true }),
        supabase.from('business_hours').select('*').order('weekday'),
        supabase
          .from('blocked_dates')
          .select('*')
          .gte('blocked_date', new Date().toISOString().slice(0, 10)),
        supabase.from('business_settings').select('*').limit(1).maybeSingle(),
      ]);

      if (svcRes.error) throw svcRes.error;
      if (hoursRes.error) throw hoursRes.error;
      if (blockedRes.error) throw blockedRes.error;
      if (settingsRes.error) throw settingsRes.error;

      setServices(svcRes.data ?? []);
      setHours(hoursRes.data ?? []);
      setBlockedDates(blockedRes.data ?? []);
      setSettings(settingsRes.data ?? null);

      // Public appointments fetch is optional — slot availability also works
      // when policies restrict reads. We attempt, and silently fall back to
      // an empty list if forbidden.
      const today = new Date().toISOString().slice(0, 10);
      const apptRes = await supabase
        .from('appointments')
        .select('id, appointment_date, start_time, end_time, status, service_id')
        .gte('appointment_date', today);
      if (!apptRes.error) {
        setAppointments((apptRes.data ?? []) as unknown as Appointment[]);
      } else {
        setAppointments([]);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { services, hours, blockedDates, appointments, settings, loading, error, refresh: load };
}
