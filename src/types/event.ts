import type { SubunitId } from '@/types/subunit';

export type EventKind = 'workshop' | 'training' | 'hackathon' | 'gathering';

/** Only what the event card shows. Grow it as screens need more. */
export type EventSummary = {
  id: string;
  hostId: SubunitId;
  kind: EventKind;
  title: string;
  /** E.g. "09:00–12:00". */
  time: string;
  location: string;
  /** ISO 8601 */
  startsAt: string;
  seatsLeft: number;
  isRegistered?: boolean;
};

/** Extra content for the details screen. Sections without data are left out. */
export type EventDetails = {
  hostLabel?: string;
  organizer?: string;
  locationHint?: string;
  scoreNote?: { title: string; body: string };
  about?: string;
  outcomes?: readonly string[];
  bring?: string;
  trainers?: readonly { id: string; initials: string; name: string; role: string }[];
  /** Registration figures, e.g. price "Free" and closing date "4 Dec". */
  price?: string;
  seats?: number;
  closes?: string;
};
