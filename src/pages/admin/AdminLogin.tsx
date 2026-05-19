import { useState } from 'react';
import { AlertTriangle, Database, Loader2, Lock, Mail, Wrench } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

interface Props {
  signIn: (email: string, password: string) => Promise<void>;
}

export default function AdminLogin({ signIn }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      // Auth state listener will pick up the rest.
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign in failed.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-ember-200/40 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-navy-200/50 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-card border border-ink-100 p-8">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-ink-900 to-navy-800 flex items-center justify-center">
              <Wrench className="h-5 w-5 text-ember-300" />
            </span>
            <div>
              <p className="font-display font-bold text-lg text-ink-900">HomeCraft Admin</p>
              <p className="text-xs uppercase tracking-wider text-ink-500">Secure sign in</p>
            </div>
          </div>

          <h1 className="heading-md mt-8">Sign in to your dashboard</h1>
          <p className="text-sm text-ink-500 mt-2">
            Use the admin credentials provisioned in Supabase Auth.
          </p>

          {!isSupabaseConfigured && (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 flex items-start gap-3">
              <Database className="h-5 w-5 mt-0.5 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold text-amber-900">Supabase not connected</p>
                <p className="mt-1 text-amber-800">
                  Add <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
                  <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> to your <span className="font-mono">.env</span>{' '}
                  file, then restart the dev server to enable admin sign-in.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  className="input pl-10"
                  placeholder="admin@homecraft.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  className="input pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="text-xs text-ink-400 mt-6 text-center">
            Authorized via <span className="font-semibold text-ink-700">admin_users.user_id</span>
          </p>
        </div>

        <p className="text-center mt-6 text-sm text-ink-500">
          Looking for a repair?{' '}
          <a href="/" className="font-semibold text-ink-900 hover:text-ember-700 underline-offset-4 hover:underline">
            Back to website
          </a>
        </p>
      </div>
    </div>
  );
}
