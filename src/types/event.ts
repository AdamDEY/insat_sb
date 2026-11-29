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
  isWaitlisted?: boolean;
  hasWaitlist?: boolean;
};

export type EventStatus = 'draft' | 'published' | 'cancelled';

export type RegistrationStatus = 'confirmed' | 'waitlisted';

export type Registration = { status: RegistrationStatus; ticketCode: string };

/** Everything the app knows about one event. */
export type EventItem = EventSummary & {
  status: EventStatus;
  coHostIds: readonly SubunitId[];
  description: string;
  /** ISO 8601. The same as `startsAt` unless the event runs over several days. */
  endsOn: string;
  seats: number;
  confirmedCount: number;
  waitlistCount: number;
  /** ISO 8601, the last day to register. */
  registrationCloses: string;
  hasWaitlist: boolean;
  whatToBring: string;
  trainers: string;
  registration?: Registration;
};

/** A row of `public.events`. */
export type EventRow = {
  id: string;
  host_id: SubunitId;
  co_host_ids: SubunitId[];
  kind: EventKind;
  status: EventStatus;
  title: string;
  description: string;
  location: string;
  event_date: string;
  end_date: string;
  starts_at: string;
  ends_at: string;
  seats: number;
  registration_closes: string;
  has_waitlist: boolean;
  what_to_bring: string;
  trainers: string;
  confirmed_count: number;
  waitlist_count: number;
};
