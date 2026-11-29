import type { FeedKindFilter } from '@/types/feed';

export const FEED_KIND_OPTIONS: readonly { value: FeedKindFilter; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'workshop', label: 'Workshops' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'training', label: 'Trainings' },
  { value: 'gathering', label: 'Gatherings' },
];
