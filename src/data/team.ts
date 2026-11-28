// Sample content from the design canvas, screen 18. The bracketed SB board
// names and addresses are placeholders in the canvas itself.
import { SUBUNITS } from '@/data/subunits';
import type { Option } from '@/types/event-form';
import type { Permission, TeamGroupData } from '@/types/team';

export const SUBUNIT_OPTIONS: readonly Option[] = [
  'aess', 'sb', 'cs', 'ras', 'ias', 'pes', 'sight', 'embs', 'wie',
].map((id) => ({ value: id, label: SUBUNITS[id as keyof typeof SUBUNITS].name }));

export const POSITION_OPTIONS: readonly Option[] = [
  { value: 'secretary', label: 'Gen. secretary' },
  { value: 'chair', label: 'Chair' },
  { value: 'vice-chair', label: 'Vice chair' },
  { value: 'treasurer', label: 'Treasurer' },
  { value: 'webmaster', label: 'Webmaster' },
];

export const PERMISSIONS: readonly Permission[] = [
  { id: 'events', label: 'Create and edit events', detail: 'for their subunit only' },
  { id: 'scan', label: 'Scan tickets at the door', detail: 'check-in and check-out' },
  { id: 'points', label: 'Add contribution points', detail: 'organizing, cleaning, media, trainers' },
  {
    id: 'approve',
    label: 'Approve position points and revoke awards',
    detail: 'SB board only',
    isBoardOnly: true,
  },
];

export const DEFAULT_PERMISSION_IDS = ['events', 'scan', 'points'];

export const POSITION_POINTS_NOTE =
  'The position also counts as held this semester: +30 points go to this member when the semester closes, after SB approval.';

export const TEAM_GROUPS: readonly TeamGroupData[] = [
  {
    hostId: 'sb',
    title: 'SB board',
    admins: [
      { id: 'sb-chair', name: '[SB chair name]', initials: 'SA', email: 'chair@[branch email domain]', position: 'Chair' },
      { id: 'sb-secretary', name: '[SB secretary name]', initials: 'NB', email: 'secretary@[branch email domain]', position: 'Secretary' },
    ],
  },
  {
    hostId: 'cs',
    title: 'CS chapter',
    admins: [
      { id: 'ines', name: 'Ines N.', initials: 'IN', email: 'ines.n@insat.ucar.tn', position: 'Gen. secretary' },
      { id: 'karim', name: 'Karim B.', initials: 'KB', email: 'karim.b@insat.ucar.tn', position: 'Chair' },
    ],
  },
  {
    hostId: 'ras',
    title: 'RAS chapter',
    admins: [
      { id: 'hiba', name: 'Hiba R.', initials: 'HR', email: 'hiba.r@insat.ucar.tn', position: 'Gen. secretary' },
    ],
  },
];
