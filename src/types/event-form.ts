import type { SubunitId } from '@/types/subunit';

export type EventKind = 'workshop' | 'training' | 'hackathon' | 'gathering';

export type Option = { value: string; label: string };

export type EventDraft = {
  coHostIds: SubunitId[];
  title: string;
  kind: EventKind;
  description: string;
  date: string;
  startsAt: string;
  endsAt: string;
  location: string;
  seats: string;
  closes: string;
  audience: Option;
  whatToBring: string;
  trainers: string;
  hasWaitlist: boolean;
  notify: Option;
};
