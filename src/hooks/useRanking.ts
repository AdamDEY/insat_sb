import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchRanking } from '@/lib/ranking-api';
import { queryKeys } from '@/lib/query-keys';

/** The TSYP ranking. */
export function useRanking() {
  return useScreenQuery({ queryKey: queryKeys.ranking, queryFn: fetchRanking });
}
