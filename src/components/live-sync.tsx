import { useLiveRefresh } from '@/hooks/useLiveRefresh';
import { queryClient } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';

const LIVE_TABLES = ['events', 'open_calls'] as const;

function markOutOfDate() {
  void queryClient.invalidateQueries({ queryKey: queryKeys.events });
  void queryClient.invalidateQueries({ queryKey: queryKeys.calls });
}

/** Keeps cached events and calls current while someone is signed in. Renders nothing. */
export function LiveSync() {
  useLiveRefresh(LIVE_TABLES, markOutOfDate);

  return null;
}
