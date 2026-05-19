/**
 * Wrap a promise (or thenable like a Supabase query builder) with a
 * timeout, so it can never hang the UI indefinitely.
 *
 * Rejects with `${label} timed out` after `ms` if the underlying promise
 * has not settled. The original promise continues to run — we just stop
 * waiting on it.
 */
export const withTimeout = <T>(p: PromiseLike<T>, ms: number, label: string): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    Promise.resolve(p).then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
