import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchMyPoints } from '@/lib/activity-api';
import { queryKeys } from '@/lib/query-keys';

/** The signed-in member's points. */
export function useMyPoints() {
  return useScreenQuery({ queryKey: queryKeys.points, queryFn: fetchMyPoints });
}
