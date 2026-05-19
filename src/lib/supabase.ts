import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isPlaceholder = (v: string | undefined) =>
  !v || v.trim() === '' || v.includes('PASTE_YOUR');

export const isSupabaseConfigured = !isPlaceholder(rawUrl) && !isPlaceholder(rawKey);

// When env is missing or contains placeholders, fall back to a *valid-format*
// demo URL so `createClient` (which internally calls `new URL(...)`) never
// throws and the app can render in demo mode. The real Supabase logic is
// unchanged — once valid env values are present, the client is constructed
// with them exactly as before.
const DEMO_URL = 'https://placeholder.supabase.co';
const DEMO_KEY = 'placeholder-anon-key';

const supabaseUrl = isSupabaseConfigured ? (rawUrl as string) : DEMO_URL;
const supabaseAnonKey = isSupabaseConfigured ? (rawKey as string) : DEMO_KEY;

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing or unset. ' +
      'Running in demo mode with safe fallback data. ' +
      'Once you add valid values to .env, the app will automatically use real Supabase data.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
