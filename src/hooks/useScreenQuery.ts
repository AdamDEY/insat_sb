import {
  hashKey,
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

/**
 * `useQuery` for screens: also refreshes out-of-date data when the screen comes back into
 * focus, since tabs and stacked screens stay mounted.
 */
export function useScreenQuery<T>(options: UseQueryOptions<T, Error, T, QueryKey>) {
  const queryClient = useQueryClient();
  const query = useQuery(options);
  // The key is a new array on every render; its hash only changes when the key does.
  const hash = hashKey(options.queryKey);

  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries(
        { type: 'active', stale: true, predicate: (item) => item.queryHash === hash },
        // A request already on its way is good enough.
        { cancelRefetch: false },
      );
    }, [hash, queryClient]),
  );

  return query;
}
