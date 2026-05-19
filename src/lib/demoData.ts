import type {
  Appointment,
  BlockedDate,
  BusinessHours,
  BusinessSettings,
  Service,
} from '../types/database';

/**
 * Demo data used only when Supabase env values are missing.
 * Once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are added,
 * the hooks bypass this entirely and load real data from Supabase.
 */

export const demoSettings: BusinessSettings = {
  id: 'demo-settings',
  business_name: 'HomeCraft',
  business_email: 'hello@homecraft.com',
  business_phone: '(555) 123-4567',
  business_address: '440 Maple Avenue, Suite 12, Austin, TX 78701',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  created_at: new Date().toISOString(),
};

export const demoServices: Service[] = [
  {
    id: 'demo-svc-handyman',
    name: 'General Handyman Visit',
    description:
      'A skilled handyman tackles a list of small home repairs and minor fixes on a single visit.',
    duration_minutes: 90,
    price: 149,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-svc-plumbing',
    name: 'Plumbing Repair Visit',
    description:
      'Professional plumbing repair for leaky faucets, slow drains, or small fixture replacements.',
    duration_minutes: 60,
    price: 179,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-svc-electrical',
    name: 'Electrical Repair Visit',
    description:
      'Safe electrical repair by a licensed technician — outlets, switches, and light fixtures.',
    duration_minutes: 60,
    price: 199,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-svc-drywall',
    name: 'Drywall & Paint Repair',
    description:
      'Patch holes, smooth out cracks, and refresh paint touch-ups in any room.',
    duration_minutes: 120,
    price: 229,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-svc-assembly',
    name: 'Furniture Assembly',
    description: 'Careful assembly of flat-pack furniture, shelving, and storage units.',
    duration_minutes: 90,
    price: 129,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-svc-consult',
    name: 'Home Repair Consultation',
    description:
      'A 30-minute in-home consultation to scope and price upcoming home repairs.',
    duration_minutes: 30,
    price: 79,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const demoHours: BusinessHours[] = [
  { id: 'demo-h-0', weekday: 0, is_open: false, start_time: '09:00:00', end_time: '17:00:00' },
  { id: 'demo-h-1', weekday: 1, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-2', weekday: 2, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-3', weekday: 3, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-4', weekday: 4, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-5', weekday: 5, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-6', weekday: 6, is_open: true, start_time: '09:00:00', end_time: '15:00:00' },
];

export const demoBlockedDates: BlockedDate[] = [];

const todayISO = new Date().toISOString().slice(0, 10);
const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const demoAppointments: Appointment[] = [
  {
    id: 'demo-appt-1',
    full_name: 'Jordan Avery',
    email: 'jordan@example.com',
    phone: '(555) 010-2241',
    service_id: 'demo-svc-plumbing',
    appointment_date: addDays(1),
    start_time: '10:00:00',
    end_time: '11:00:00',
    status: 'confirmed',
    notes: 'Kitchen sink drips constantly — replaced cartridge once already.',
    created_at: todayISO,
  },
  {
    id: 'demo-appt-2',
    full_name: 'Priya Shah',
    email: 'priya@example.com',
    phone: '(555) 010-1199',
    service_id: 'demo-svc-electrical',
    appointment_date: addDays(2),
    start_time: '14:00:00',
    end_time: '15:00:00',
    status: 'pending',
    notes: null,
    created_at: todayISO,
  },
  {
    id: 'demo-appt-3',
    full_name: 'Marcus Lee',
    email: 'marcus@example.com',
    phone: '(555) 010-3402',
    service_id: 'demo-svc-assembly',
    appointment_date: addDays(3),
    start_time: '09:00:00',
    end_time: '10:30:00',
    status: 'pending',
    notes: 'Two bookcases and one desk to assemble.',
    created_at: todayISO,
  },
  {
    id: 'demo-appt-4',
    full_name: 'Elena Ruiz',
    email: 'elena@example.com',
    phone: '(555) 010-7780',
    service_id: 'demo-svc-handyman',
    appointment_date: addDays(-2),
    start_time: '11:00:00',
    end_time: '12:30:00',
    status: 'completed',
    notes: null,
    created_at: todayISO,
  },
];
