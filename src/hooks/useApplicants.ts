import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchApplicants } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';

/** The applicants of a call this admin manages. */
export function useApplicants(callId: string) {
  return useScreenQuery({
    queryKey: queryKeys.applicants(callId),
    queryFn: () => fetchApplicants(callId),
  });
}
