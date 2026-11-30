import { useQueryClient } from '@tanstack/react-query';

import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchCall } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';
import type { OpenCall } from '@/types/call';

/** One call, shown straight from the list when that's already loaded. `null` if it's gone. */
export function useCall(id: string) {
  const queryClient = useQueryClient();

  return useScreenQuery<OpenCall | null>({
    queryKey: queryKeys.call(id),
    queryFn: () => fetchCall(id),
    initialData: () =>
      queryClient.getQueryData<OpenCall[]>(queryKeys.calls)?.find((call) => call.id === id),
    initialDataUpdatedAt: () => queryClient.getQueryState(queryKeys.calls)?.dataUpdatedAt,
  });
}
