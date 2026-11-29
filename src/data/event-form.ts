// Options come from the design canvas, screen 15.
import { POINTS_RULES } from '@/data/points-rules';
import type { EventKind } from '@/types/event';
import type { EventDraft } from '@/types/event-form';

const RULE_BY_KIND: Record<EventKind, string> = {
  workshop: 'workshop',
  training: 'workshop',
  hackathon: 'competition',
  gathering: 'gathering',
};

export const EVENT_KINDS: readonly { value: EventKind; label: string }[] = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'training', label: 'Training' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'gathering', label: 'Gathering' },
];

/** Points for attending, taken from the official rules so both stay in step. */
export function getAttendancePoints(kind: EventKind) {
  return POINTS_RULES.find((rule) => rule.id === RULE_BY_KIND[kind])?.points ?? 0;
}

export const ATTENDANCE_REQUIREMENTS = [
  { label: 'Minimum time in the room', value: '80%' },
  { label: 'Scans required', value: 'In + out' },
] as const;

export const EMPTY_EVENT: EventDraft = {
  coHostIds: [],
  title: '',
  kind: 'workshop',
  description: '',
  startsAt: '',
  endsAt: '',
  location: '',
  seats: '',
  whatToBring: '',
  trainers: '',
  hasWaitlist: true,
};
