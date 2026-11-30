import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchEvents } from '@/lib/events-api';
import { queryKeys } from '@/lib/query-keys';

/** Every event this account may see, soonest first. */
export function useEvents() {
  return useScreenQuery({ queryKey: queryKeys.events, queryFn: fetchEvents });
}
