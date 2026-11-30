import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchAttendance } from '@/lib/attendance-api';
import { queryKeys } from '@/lib/query-keys';

/** The attendance of an event this admin manages. */
export function useAttendance(eventId: string) {
  return useScreenQuery({
    queryKey: queryKeys.eventAttendance(eventId),
    queryFn: () => fetchAttendance(eventId),
  });
}
