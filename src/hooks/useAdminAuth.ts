import { useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { withTimeout } from '../lib/timeout';

interface State {
  loading: boolean;
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  checked: boolean; // admin lookup completed (true even if not admin)
  authError: string | null;
}

const INITIAL: State = {
  loading: true,
  session: null,
  user: null,
  isAdmin: false,
  checked: false,
  authError: null,
};

const SESSION_TIMEOUT_MS = 8000;
const ADMIN_TIMEOUT_MS = 8000;
// Final safety net — if anything below misbehaves, the UI must never
// stay on "Verifying access..." for longer than this.
const WATCHDOG_MS = 12000;

/**
 * Robust admin auth hook.
 *
 * Resolution flow:
 *  1. getSession() (with timeout)
 *  2. If session, admin_users lookup by user_id via maybeSingle() (with timeout)
 *  3. Always lands on { loading: false, checked: true } regardless of outcome
 *
 * Concurrency safety:
 *  - INITIAL_SESSION events from onAuthStateChange are ignored because init()
 *    already handles the initial load — this prevents two concurrent admin
 *    checks fighting over state on mount.
 *  - A ticket counter ensures only the most-recent resolve() writes state,
 *    so an older verification can't clobber a newer one.
 *
 * Safety nets:
 *  - Per-call timeouts on getSession() and admin_users lookup.
 *  - A single watchdog timer that forces loading=false after WATCHDOG_MS
 *    if everything above somehow fails to land.
 *
 * Never auto-signs the user out on transient errors.
 */
export function useAdminAuth() {
  const [state, setState] = useState<State>(INITIAL);
  // Increments on every resolveAdmin() call. Older calls early-return on
  // completion so they can't overwrite a newer resolve's result.
  const ticketRef = useRef(0);

  const resolveAdmin = async (session: Session | null) => {
    const ticket = ++ticketRef.current;
    const isCurrent = () => ticketRef.current === ticket;

    if (!session) {
      if (isCurrent()) {
        setState({
          loading: false,
          session: null,
          user: null,
          isAdmin: false,
          checked: true,
          authError: null,
        });
      }
      return;
    }

    try {
      const user = session.user;
      const { data, error } = await withTimeout(
        supabase
          .from('admin_users')
          .select('id, user_id')
          .eq('user_id', user.id)
          .maybeSingle(),
        ADMIN_TIMEOUT_MS,
        'Admin verification'
      );
      if (!isCurrent()) return;
      setState({
        loading: false,
        session,
        user,
        isAdmin: !!data && !error,
        checked: true,
        authError: error ? error.message : null,
      });
    } catch (e) {
      if (!isCurrent()) return;
      const msg = e instanceof Error ? e.message : 'Admin verification failed';
      // eslint-disable-next-line no-console
      console.warn('[useAdminAuth] admin verification error:', msg);
      setState({
        loading: false,
        session,
        user: session.user,
        isAdmin: false,
        checked: true,
        authError: msg,
      });
    }
  };

  useEffect(() => {
    // Demo mode: no Supabase env yet. Don't make any auth/network calls.
    if (!isSupabaseConfigured) {
      setState({
        loading: false,
        session: null,
        user: null,
        isAdmin: false,
        checked: true,
        authError: null,
      });
      return;
    }

    let unmounted = false;

    // Final safety net so the UI can never sit on "Verifying access..."
    // forever if both the session and admin checks misbehave.
    const watchdog = setTimeout(() => {
      if (unmounted) return;
      setState((s) =>
        s.checked
          ? s
          : {
              ...s,
              loading: false,
              checked: true,
              authError:
                'Auth check timed out. Please refresh the page or sign in again.',
            }
      );
    }, WATCHDOG_MS);

    const init = async () => {
      try {
        const { data, error } = await withTimeout(
          supabase.auth.getSession(),
          SESSION_TIMEOUT_MS,
          'Session lookup'
        );
        if (unmounted) return;
        if (error) throw error;
        await resolveAdmin(data.session);
      } catch (e) {
        if (unmounted) return;
        const msg = e instanceof Error ? e.message : 'Could not load session';
        // eslint-disable-next-line no-console
        console.warn('[useAdminAuth] init error:', msg);
        setState({
          loading: false,
          session: null,
          user: null,
          isAdmin: false,
          checked: true,
          authError: msg,
        });
      } finally {
        clearTimeout(watchdog);
      }
    };

    void init();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (unmounted) return;
      // init() already handles the initial load. If we processed this event
      // we'd run two concurrent admin checks on mount and they could clobber
      // each other's state writes — leading to a stuck "Verifying access..."
      // screen. Subsequent events (SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED,
      // USER_UPDATED) still trigger a recheck below.
      if (event === 'INITIAL_SESSION') return;
      void resolveAdmin(session);
    });

    return () => {
      unmounted = true;
      clearTimeout(watchdog);
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Supabase is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env, then restart the dev server.'
      );
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  };

  return { ...state, signIn, signOut };
}
