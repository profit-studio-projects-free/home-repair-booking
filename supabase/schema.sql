-- =====================================================================
-- HomeCraft — Premium Home Repair Booking Platform
-- Supabase schema, policies, and seed data
-- =====================================================================
-- Run this in the Supabase SQL editor (paste once, run once).
-- =====================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ---------- services ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  price numeric(10,2) not null check (price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- appointments ----------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  service_id uuid not null references public.services(id) on delete restrict,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','cancelled','completed')),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists appointments_date_idx on public.appointments(appointment_date);
create index if not exists appointments_service_idx on public.appointments(service_id);

-- ---------- business_hours ----------
create table if not exists public.business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null unique check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time not null default '08:00',
  end_time time not null default '18:00'
);

-- ---------- blocked_dates ----------
create table if not exists public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text,
  created_at timestamptz not null default now()
);

-- ---------- business_settings ----------
create table if not exists public.business_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null default 'HomeCraft',
  business_email text not null default 'hello@homecraft.com',
  business_phone text not null default '(555) 123-4567',
  business_address text not null default '440 Maple Avenue, Suite 12, Austin, TX 78701',
  slot_interval_minutes integer not null default 30 check (slot_interval_minutes >= 5),
  booking_notice_hours integer not null default 2 check (booking_notice_hours >= 0),
  created_at timestamptz not null default now()
);

-- ---------- admin_users ----------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.services           enable row level security;
alter table public.appointments       enable row level security;
alter table public.business_hours     enable row level security;
alter table public.blocked_dates      enable row level security;
alter table public.business_settings  enable row level security;
alter table public.admin_users        enable row level security;

-- helper: is the current auth user in admin_users?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  );
$$;

-- ---------- services policies ----------
drop policy if exists "services_read_active_public" on public.services;
create policy "services_read_active_public"
  on public.services for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all"
  on public.services for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- appointments policies ----------
-- Public users can INSERT but cannot read others' appointments.
drop policy if exists "appointments_insert_public" on public.appointments;
create policy "appointments_insert_public"
  on public.appointments for insert
  to anon, authenticated
  with check (true);

drop policy if exists "appointments_admin_read" on public.appointments;
create policy "appointments_admin_read"
  on public.appointments for select
  to authenticated
  using (public.is_admin());

drop policy if exists "appointments_admin_update" on public.appointments;
create policy "appointments_admin_update"
  on public.appointments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "appointments_admin_delete" on public.appointments;
create policy "appointments_admin_delete"
  on public.appointments for delete
  to authenticated
  using (public.is_admin());

-- ---------- business_hours policies ----------
drop policy if exists "business_hours_read_public" on public.business_hours;
create policy "business_hours_read_public"
  on public.business_hours for select
  to anon, authenticated
  using (true);

drop policy if exists "business_hours_admin_all" on public.business_hours;
create policy "business_hours_admin_all"
  on public.business_hours for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- blocked_dates policies ----------
drop policy if exists "blocked_dates_read_public" on public.blocked_dates;
create policy "blocked_dates_read_public"
  on public.blocked_dates for select
  to anon, authenticated
  using (true);

drop policy if exists "blocked_dates_admin_all" on public.blocked_dates;
create policy "blocked_dates_admin_all"
  on public.blocked_dates for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- business_settings policies ----------
drop policy if exists "business_settings_read_public" on public.business_settings;
create policy "business_settings_read_public"
  on public.business_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "business_settings_admin_all" on public.business_settings;
create policy "business_settings_admin_all"
  on public.business_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- admin_users policies ----------
-- An authenticated user can check whether their own user_id row exists.
drop policy if exists "admin_users_self_select" on public.admin_users;
create policy "admin_users_self_select"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

-- Only existing admins can manage the table.
drop policy if exists "admin_users_admin_all" on public.admin_users;
create policy "admin_users_admin_all"
  on public.admin_users for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================================
-- Seed data (idempotent)
-- =====================================================================

-- Business settings (single row)
insert into public.business_settings (business_name, business_email, business_phone, business_address, slot_interval_minutes, booking_notice_hours)
select 'HomeCraft', 'hello@homecraft.com', '(555) 123-4567', '440 Maple Avenue, Suite 12, Austin, TX 78701', 30, 2
where not exists (select 1 from public.business_settings);

-- Default weekly hours (Mon–Sat open, Sun closed)
insert into public.business_hours (weekday, is_open, start_time, end_time) values
  (0, false, '09:00', '17:00'),
  (1, true,  '08:00', '18:00'),
  (2, true,  '08:00', '18:00'),
  (3, true,  '08:00', '18:00'),
  (4, true,  '08:00', '18:00'),
  (5, true,  '08:00', '18:00'),
  (6, true,  '09:00', '15:00')
on conflict (weekday) do nothing;

-- Default services
insert into public.services (name, description, duration_minutes, price, is_active) values
  ('General Handyman Visit',  'A skilled handyman tackles a list of small home repairs and minor fixes on a single visit.', 90,  149, true),
  ('Plumbing Repair Visit',   'Professional plumbing repair for leaky faucets, slow drains, or small fixture replacements.', 60,  179, true),
  ('Electrical Repair Visit', 'Safe electrical repair by a licensed technician — outlets, switches, and light fixtures.',     60,  199, true),
  ('Drywall & Paint Repair',  'Patch holes, smooth out cracks, and refresh paint touch-ups in any room.',                     120, 229, true),
  ('Furniture Assembly',      'Careful assembly of flat-pack furniture, shelving, and storage units.',                        90,  129, true),
  ('Home Repair Consultation','A 30-minute in-home consultation to scope and price upcoming home repairs.',                   30,  79,  true)
on conflict do nothing;

-- =====================================================================
-- How to promote an admin
-- =====================================================================
-- 1. Create a user in Supabase Auth (email + password).
-- 2. Find their user_id in auth.users.
-- 3. Run:
--    insert into public.admin_users (user_id) values ('THE-AUTH-USER-ID');
-- =====================================================================
