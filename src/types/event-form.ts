import type { EventKind } from '@/types/event';
import type { SubunitId } from '@/types/subunit';

export type Option = { value: string; label: string };

export type EventDraft = {
  coHostIds: SubunitId[];
  title: string;
  kind: EventKind;
  description: string;
  /** `YYYY-MM-DD` */
  date?: string;
  /** `YYYY-MM-DD`. Empty means the event ends the day it starts. */
  endDate?: string;
  /** `HH:MM` */
  startsAt: string;
  endsAt: string;
  location: string;
  seats: string;
  /** `YYYY-MM-DD` */
  closes?: string;
  whatToBring: string;
  trainers: string;
  hasWaitlist: boolean;
};

export type EventErrors = Partial<Record<keyof EventDraft, string>>;
