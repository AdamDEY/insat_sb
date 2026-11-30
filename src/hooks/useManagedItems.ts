import { useAdminHost } from '@/hooks/useAdminHost';
import { useCalls } from '@/hooks/useCalls';
import { useEvents } from '@/hooks/useEvents';

/** The events and calls this admin runs: their subunit's, or everything for the SB board. */
export function useManagedItems() {
  const { hostId, isBoard } = useAdminHost();
  const events = useEvents();
  const calls = useCalls();
  const isManaged = (item: { hostId: string }) => isBoard || item.hostId === hostId;

  return {
    data:
      events.data && calls.data
        ? { events: events.data.filter(isManaged), calls: calls.data.filter(isManaged) }
        : undefined,
    hasFailed: events.isError || calls.isError,
    reload: () => {
      void events.refetch();
      void calls.refetch();
    },
  };
}
