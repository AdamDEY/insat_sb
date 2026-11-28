import type { SubunitId } from '@/types/subunit';

/** Only what the event card shows. Grow it as screens need more. */
export type EventSummary = {
  id: string;
  hostId: SubunitId;
  kind: string;
  title: string;
  meta: string;
  /** ISO 8601 */
  startsAt: string;
  seatsLeft: number;
};
