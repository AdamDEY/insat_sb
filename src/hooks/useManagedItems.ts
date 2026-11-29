import { useCallback } from 'react';

import { useAdminHost } from '@/hooks/useAdminHost';
import { useAsyncData } from '@/hooks/useAsyncData';
import { fetchCalls } from '@/lib/calls-api';
import { fetchEvents } from '@/lib/events-api';

/** The events and calls this admin runs: their subunit's, or everything for the SB board. */
export function useManagedItems() {
  const { hostId, isBoard } = useAdminHost();
  const load = useCallback(async () => {
    const [events, calls] = await Promise.all([fetchEvents(), fetchCalls()]);
    const isManaged = (item: { hostId: string }) => isBoard || item.hostId === hostId;

    return { events: events.filter(isManaged), calls: calls.filter(isManaged) };
  }, [hostId, isBoard]);

  return useAsyncData(load);
}
