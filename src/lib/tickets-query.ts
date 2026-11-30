import { fetchTickets } from '@/lib/events-api';
import { queryKeys } from '@/lib/query-keys';

/** How an account's tickets are cached, wherever they're asked for. */
export function ticketsQuery(userId: string | undefined) {
  return {
    queryKey: queryKeys.myTickets(userId),
    queryFn: fetchTickets,
    enabled: userId !== undefined,
    // Never dropped from memory, or they'd drop out of the saved copy too.
    gcTime: Infinity,
  };
}
