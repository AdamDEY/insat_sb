// Options and the sample draft come from the design canvas, screen 15.
import { POINTS_RULES } from '@/data/points-rules';
import type { EventKind } from '@/types/event';
import type { EventDraft, Option } from '@/types/event-form';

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

export const AUDIENCE_OPTIONS: readonly Option[] = [
  { value: 'insat', label: 'All INSAT students' },
  { value: 'ieee', label: 'IEEE members only' },
  { value: 'followers', label: 'CS followers only' },
];

export const NOTIFY_OPTIONS: readonly Option[] = [
  { value: 'branch', label: 'Whole branch (all members)' },
  { value: 'followers', label: 'CS followers only' },
];

export const SAMPLE_DRAFT: EventDraft = {
  coHostIds: ['wie'],
  title: 'Intro to machine learning',
  kind: 'workshop',
  description: 'From linear regression to your first neural network, with notebooks you keep.',
  date: 'Sat 9 Jan 2027',
  startsAt: '09:00',
  endsAt: '12:00',
  location: 'Lab Info 2',
  seats: '30',
  closes: '8 Jan, 23:59',
  audience: AUDIENCE_OPTIONS[0],
  whatToBring: 'Laptop with Python 3 and Jupyter',
  trainers: '',
  hasWaitlist: true,
  notify: NOTIFY_OPTIONS[0],
};
