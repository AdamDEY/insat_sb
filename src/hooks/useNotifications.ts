import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchNotifications } from '@/lib/notifications-api';
import { queryKeys } from '@/lib/query-keys';

/** The member's notifications. */
export function useNotifications() {
  return useScreenQuery({ queryKey: queryKeys.notifications, queryFn: fetchNotifications });
}
