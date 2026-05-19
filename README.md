# HomeCraft — Premium Home Repair Booking Platform

A production-ready booking website + admin dashboard for a premium home repair business, built with **React + TypeScript + Vite + Supabase + Tailwind**.

## Quick start

```bash
# 1. install dependencies
npm install

# 2. configure Supabase
#    edit .env and set:
#    VITE_SUPABASE_URL=...
#    VITE_SUPABASE_ANON_KEY=...

# 3. run dev server
npm run dev
```

Visit:

- **Public site:** http://localhost:5173
- **Admin login:** http://localhost:5173/admin

## Supabase setup

1. Create a Supabase project.
2. In the SQL editor, paste and run [`supabase/schema.sql`](./supabase/schema.sql) — it creates all tables, policies, and seed data.
3. In **Authentication → Users**, create a user with email + password for your admin.
4. Promote the user to admin by running:

```sql
insert into public.admin_users (user_id) values ('<the auth user id>');
```

5. Sign in at `/admin` with the user's email and password.

## Architecture

- `src/lib/supabase.ts` — Supabase client (uses `import.meta.env.VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`).
- `src/lib/availability.ts` — slot generator using business hours, blocked dates, existing appointments, service duration, slot interval, and booking notice.
- `src/hooks/usePublicData.ts` — loads services, hours, blocked dates, business settings for the public site.
- `src/hooks/useAdminAuth.ts` — Supabase Auth session handling + `admin_users.user_id` check (uses `maybeSingle()`, never auto-signs out on transient errors).
- `src/pages/PublicSite.tsx` — Navbar + Hero + Services + About + Booking + Footer.
- `src/pages/admin/AdminLayout.tsx` — protected dashboard shell with sidebar.
- `src/pages/admin/Admin*.tsx` — six dashboard pages: Overview, Appointments, Services, Business Hours, Blocked Dates, Settings.

## Booking insert rule

Public users **can insert** appointments but cannot read them. The booking form uses:

```ts
const { error } = await supabase.from('appointments').insert(payload);
```

It does **not** chain `.select()` — the success confirmation is rendered from local form state.

## Admin auth flow

1. `supabase.auth.getSession()` on mount.
2. If no session → show login form.
3. If session → `supabase.auth.getUser()` then query `admin_users` where `user_id = user.id` with `.maybeSingle()`.
4. Loading state is always cleared in a `finally` block.
5. `onAuthStateChange` re-checks admin access on session changes — never auto-signs out.
