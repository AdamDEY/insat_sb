import { useEffect, useState } from 'react';

import { ticketPersister } from '@/lib/offline-tickets';
import { queryClient } from '@/lib/query-client';
import { getSavedUserId, supabase } from '@/lib/supabase';

/**
 * Who is signed in, kept up to date. `isLoading` until storage has been read. Without a
 * connection an expired session can't be renewed, but its owner stays signed in.
 */
export function useSession() {
  // Read straight from storage: renewing an expired session without a connection takes a
  // while, and the tickets shouldn't have to wait for it.
  const [userId, setUserId] = useState(() => (supabase ? getSavedUserId() : undefined));
  // Without a configured client there's nothing to wait for: everyone is signed out.
  const [isLoading, setIsLoading] = useState(() => supabase !== null && !getSavedUserId());

  useEffect(() => {
    if (!supabase) return;

    let previousId = getSavedUserId();

    // Fires once with the stored session, then on every sign-in, refresh and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextId = session?.user.id ?? getSavedUserId();

      // One account must never be shown what was cached or saved for another.
      if (previousId && nextId !== previousId) queryClient.clear();
      if (!nextId) void ticketPersister.removeClient();
      previousId = nextId;

      setUserId(nextId);
      setIsLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return { userId, isLoading };
}
