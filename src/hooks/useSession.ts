import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';

/** The current Supabase session, kept up to date. `isLoading` until storage has been read. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  // Without a configured client there's nothing to wait for: everyone is signed out.
  const [isLoading, setIsLoading] = useState(supabase !== null);

  useEffect(() => {
    if (!supabase) return;

    let userId: string | undefined;

    // Fires once with the stored session, then on every sign-in, refresh and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      // One account must never be shown what was cached for another.
      if (userId && next?.user.id !== userId) queryClient.clear();
      userId = next?.user.id;

      setSession(next);
      setIsLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return { session, isLoading };
}
