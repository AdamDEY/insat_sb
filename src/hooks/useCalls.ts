import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchCalls } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';

/** Every open call, the nearest deadline first. */
export function useCalls() {
  return useScreenQuery({ queryKey: queryKeys.calls, queryFn: fetchCalls });
}
