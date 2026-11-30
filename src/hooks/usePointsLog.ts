import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchPointsLog } from '@/lib/points-api';
import { queryKeys } from '@/lib/query-keys';

/** The branch's awards, for admins. */
export function usePointsLog() {
  return useScreenQuery({ queryKey: queryKeys.pointsLog, queryFn: fetchPointsLog });
}
