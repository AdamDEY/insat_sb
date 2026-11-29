import type { FeedFilters } from '@/types/feed';
import type { SubunitId } from '@/types/subunit';

type Filterable = { hostId: SubunitId; kind?: string; title: string };

/** Whether something passes the subunit chip, the type tab and the search text. */
export function matchesFeed(item: Filterable, { subunit, kind, query }: FeedFilters) {
  const needle = query.trim().toLowerCase();

  return (
    (subunit === 'all' || item.hostId === subunit) &&
    // Items without a kind, like open calls, only show under "All types".
    (kind === 'all' || item.kind === kind) &&
    (!needle || item.title.toLowerCase().includes(needle))
  );
}
