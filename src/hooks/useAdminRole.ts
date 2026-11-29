import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/lib/supabase';
import type { SubunitId } from '@/types/subunit';

type AdminRole = {
  /** The subunit this account administers (`sb` is the whole branch), or `null`. */
  subunitId: SubunitId | null;
  refresh: () => void;
};

export const AdminRoleContext = createContext<AdminRole>({ subunitId: null, refresh: () => {} });

/** The signed-in member's admin role, provided by the root layout. */
export function useAdminRole() {
  return use(AdminRoleContext);
}

/**
 * Loads the role for the root layout. It only decides what the app shows: row level security
 * is what protects the data. A failed refresh keeps the last known answer.
 */
export function useAdminRoleSource(userId: string | undefined): AdminRole {
  const [result, setResult] = useState<{ userId: string; subunitId: SubunitId | null }>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase || !userId) return;

    let isCurrent = true;

    supabase
      .from('admin_roles')
      .select('subunit_id')
      .eq('user_id', userId)
      .maybeSingle<{ subunit_id: SubunitId }>()
      .then(({ data, error }) => {
        if (isCurrent && !error) setResult({ userId, subunitId: data?.subunit_id ?? null });
      });

    return () => {
      isCurrent = false;
    };
  }, [userId, attempt]);

  // Never hand one account the role loaded for another.
  const subunitId = userId && result?.userId === userId ? result.subunitId : null;
  const refresh = useCallback(() => setAttempt((count) => count + 1), []);

  return useMemo(() => ({ subunitId, refresh }), [subunitId, refresh]);
}
