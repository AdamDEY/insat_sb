import { useQuery } from '@tanstack/react-query';

import { useLiveRefresh } from '@/hooks/useLiveRefresh';
import { useUserId } from '@/hooks/useUserId';
import { queryClient } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';
import { ticketsQuery } from '@/lib/tickets-query';

const LIVE_TABLES = ['events', 'open_calls', 'attendance', 'point_awards', 'notifications'] as const;

function markOutOfDate() {
  void queryClient.invalidateQueries({ queryKey: queryKeys.events });
  void queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
  void queryClient.invalidateQueries({ queryKey: queryKeys.calls });
  void queryClient.invalidateQueries({ queryKey: queryKeys.attendance });
  void queryClient.invalidateQueries({ queryKey: queryKeys.points });
  void queryClient.invalidateQueries({ queryKey: queryKeys.pointsLog });
  void queryClient.invalidateQueries({ queryKey: queryKeys.ranking });
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
}

/**
 * Keeps cached data current while someone is signed in. It also loads their tickets straight
 * away, so they're saved even if the Tickets tab is never opened. Renders nothing.
 */
export function LiveSync() {
  useQuery(ticketsQuery(useUserId()));
  useLiveRefresh(LIVE_TABLES, markOutOfDate);

  return null;
}
