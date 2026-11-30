import type { PointsRule, PointsSource } from '@/types/points';

export const POINTS_SOURCE_LABELS: Record<PointsSource, string> = {
  attendance: 'Attendance · automatic from scans',
  contribution: 'Contributions · added by admins',
  position: 'Positions · per semester, SB approval',
};

export const POINTS_RULES: readonly PointsRule[] = [
  { id: 'workshop', source: 'attendance', label: 'Workshop or training', points: 10, detail: '≥80% of the session' },
  { id: 'competition', source: 'attendance', label: 'Hackathon or competition', points: 25, detail: '≥80% of the session' },
  { id: 'gathering', source: 'attendance', label: 'Branch gathering', points: 5, detail: 'checked in' },
  { id: 'no-show', source: 'attendance', label: 'No-show', points: -5, detail: 'registered, not cancelled 24 h before' },
  { id: 'lead', source: 'contribution', label: 'Event lead or coordinator', points: 25, unit: 'per event' },
  { id: 'trainer', source: 'contribution', label: 'Trainer or speaker', points: 20, unit: 'per session' },
  { id: 'organizer', source: 'contribution', label: 'Organizing team member', points: 15, unit: 'per event' },
  { id: 'media', source: 'contribution', label: 'Design, media or communication', points: 10, unit: 'per deliverable' },
  { id: 'logistics', source: 'contribution', label: 'Setup, logistics or cleaning the local', points: 5, unit: 'per shift' },
  { id: 'sb-board', source: 'position', label: 'SB executive board member', points: 40, unit: 'per semester', detail: 'chair, vice chair, secretary, treasurer' },
  { id: 'chair', source: 'position', label: 'Subunit chair or secretary', points: 30, unit: 'per semester', detail: 'any of the 8 subunits' },
  { id: 'committee', source: 'position', label: 'Committee member', points: 20, unit: 'per semester', detail: 'webmaster, media, logistics…' },
];

export const SAFEGUARDS: readonly string[] = [
  'One award per member, per event, per category; without an event, once a day',
  'Admins award for their own subunit, the SB board admin for any',
  'Positions are given by the SB board admin: one per member, per subunit, per semester',
  'Nobody awards points to themselves',
  'Any award can be revoked within 7 days, with a written reason',
  'Every change is in the log below and visible to the member',
];
