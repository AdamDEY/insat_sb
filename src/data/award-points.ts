// Sample content from the design canvas, screen 16.
import type { Member } from '@/types/member';
import type { Option } from '@/types/event-form';

export const MEMBERS: readonly Member[] = [
  { id: 'yassine', name: 'Yassine Ben Ali', initials: 'YB', detail: 'RT 3 · checked in at the event' },
  { id: 'mariem', name: 'Mariem K.', initials: 'MK', detail: 'GL 4 · checked in at the event' },
  { id: 'aziz', name: 'Aziz T.', initials: 'AT', detail: 'IIA 2 · checked in at the event' },
  { id: 'omar', name: 'Omar H.', initials: 'OH', detail: 'RT 2 · walk-in' },
];

export const LINKED_EVENT_OPTIONS: readonly Option[] = [
  { value: 'docker', label: 'Docker & containers from zero · 5 Dec' },
  { value: 'none', label: 'No event (club work)' },
];

export const SAMPLE_AWARD = {
  memberIds: ['yassine', 'mariem', 'aziz'],
  ruleId: 'logistics',
  event: LINKED_EVENT_OPTIONS[0],
  note: 'Set up Lab Info 3 and cleaned after the session',
};
