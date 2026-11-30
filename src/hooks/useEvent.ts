import { useQueryClient } from '@tanstack/react-query';

import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchEvent } from '@/lib/events-api';
import { queryKeys } from '@/lib/query-keys';
import type { EventItem } from '@/types/event';

/** One event, shown straight from the list when that's already loaded. `null` if it's gone. */
export function useEvent(id: string) {
  const queryClient = useQueryClient();

  return useScreenQuery<EventItem | null>({
    queryKey: queryKeys.event(id),
    queryFn: () => fetchEvent(id),
    initialData: () =>
      queryClient.getQueryData<EventItem[]>(queryKeys.events)?.find((event) => event.id === id),
    // Keeps the list's age, so an old copy is refreshed right away.
    initialDataUpdatedAt: () => queryClient.getQueryState(queryKeys.events)?.dataUpdatedAt,
  });
}
