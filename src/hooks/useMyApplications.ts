import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchMyApplications } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';

/** The signed-in member's applications, newest first. */
export function useMyApplications() {
  return useScreenQuery({ queryKey: queryKeys.applications, queryFn: fetchMyApplications });
}
