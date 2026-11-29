import type { EventKind, EventSummary } from '@/types/event';
import type { SubunitId } from '@/types/subunit';

export type Achievement = {
  id: string;
  kind: 'achievement';
  hostId: SubunitId;
  title: string;
  meta: string;
};

export type FeedItem = EventSummary | Achievement;

export type FeedKindFilter = 'all' | EventKind | 'achievement';

export type FeedFilters = {
  subunit: 'all' | SubunitId;
  kind: FeedKindFilter;
  query: string;
};

/** The branch-wide event promoted above the list. */
export type FeaturedEvent = {
  hostId: SubunitId;
  kind: EventKind;
  /** Shown next to the host, e.g. "Hackathon · 24h". */
  kindLabel: string;
  title: string;
  meta: string;
  spotsTaken: number;
  spots: number;
  closes: string;
};

export type OpenCallSummary = {
  hostId: SubunitId;
  title: string;
  meta: string;
};
