import { useEffect, useState } from 'react';
import { Database, ExternalLink, Settings2, Sparkles, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import Modal from './ui/Modal';

const DISMISS_KEY = 'homecraft.supabase-banner.dismissed';

/**
 * Non-blocking banner shown only when Supabase env values are missing.
 * Dismissible per session. Includes a "How to connect" modal with the
 * full setup instructions.
 */
export default function SupabaseStatusBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === '1');
    } catch {
      // ignore
    }
  }, []);

  if (isSupabaseConfigured || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="relative z-50">
        <div className="relative overflow-hidden bg-gradient-to-r from-ink-950 via-navy-900 to-ink-950 text-ink-100 border-b border-white/10 shadow-soft">
          <div className="absolute inset-y-0 left-1/3 w-72 bg-ember-500/20 blur-3xl pointer-events-none" />
          <div className="container-page relative py-2.5 flex items-center gap-3">
            <span className="h-8 w-8 shrink-0 rounded-xl bg-ember-500/15 border border-ember-400/30 flex items-center justify-center text-ember-300">
              <Database className="h-4 w-4" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight flex items-center gap-2">
                Demo mode
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-ember-300 font-semibold bg-ember-500/10 border border-ember-400/20 rounded-full px-2 py-0.5">
                  <Sparkles className="h-3 w-3" />
                  Fallback data
                </span>
              </p>
              <p className="text-xs text-ink-300 truncate">
                Add your Supabase URL and anon key to enable the real backend — services, bookings, and admin will switch automatically.
              </p>
            </div>
            <button
              onClick={() => setOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/10 transition"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Setup Supabase
            </button>
            <button
              onClick={() => setOpen(true)}
              className="sm:hidden inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/10 transition"
            >
              Setup
            </button>
            <button
              onClick={dismiss}
              aria-label="Dismiss"
              className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-ink-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Connect your Supabase project"
        description="Three quick steps to switch from demo mode to your real backend."
        size="lg"
        footer={
          <>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              Open Supabase
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button onClick={() => setOpen(false)} className="btn-primary">
              Got it
            </button>
          </>
        }
      >
        <ol className="space-y-5 text-sm">
          <Step
            n={1}
            title="Add your Supabase credentials"
            body={
              <>
                <p className="text-ink-600">
                  Open the <span className="font-mono text-ink-900">.env</span> file at the project root and set:
                </p>
                <pre className="mt-3 rounded-xl bg-ink-950 text-ember-200 text-xs p-4 overflow-auto leading-relaxed">
                  <span className="text-ink-400">VITE_SUPABASE_URL</span>=https://YOUR-PROJECT.supabase.co{'\n'}
                  <span className="text-ink-400">VITE_SUPABASE_ANON_KEY</span>=YOUR-ANON-KEY
                </pre>
                <p className="mt-2 text-xs text-ink-500">
                  You can find both values in your Supabase dashboard under <strong>Project Settings → API</strong>.
                </p>
              </>
            }
          />
          <Step
            n={2}
            title="Create the schema"
            body={
              <p className="text-ink-600">
                Paste the contents of <span className="font-mono text-ink-900">supabase/schema.sql</span> into the
                Supabase SQL editor and run it once. This creates all tables, row level security policies, and seed data.
              </p>
            }
          />
          <Step
            n={3}
            title="Promote an admin user"
            body={
              <>
                <p className="text-ink-600">
                  Create a user in <strong>Authentication → Users</strong>, then promote them by running:
                </p>
                <pre className="mt-3 rounded-xl bg-ink-950 text-ember-200 text-xs p-4 overflow-auto leading-relaxed">
                  insert into public.admin_users (user_id){'\n'}values ('THE-AUTH-USER-ID');
                </pre>
              </>
            }
          />
        </ol>

        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          Once both env values are saved, restart the dev server (<span className="font-mono">npm run dev</span>) — the
          app will automatically use real Supabase data with no other changes.
        </div>
      </Modal>
    </>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="h-8 w-8 shrink-0 rounded-xl bg-ink-900 text-white text-xs font-bold flex items-center justify-center">
        {n}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-ink-900">{title}</p>
        <div className="mt-1 text-sm">{body}</div>
      </div>
    </li>
  );
}
