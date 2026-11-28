// Sample content from the design canvas, screen 17.
import type { AuditEntry } from '@/types/points';

export const SAFEGUARDS: readonly string[] = [
  'One award per member, per event, per category',
  'Secretaries award only for their own subunit',
  'Any award can be revoked within 7 days, with a written reason',
  'Every change is in the log below and visible to the member',
];

export const AUDIT_LOG: readonly AuditEntry[] = [
  {
    id: 'cleaning',
    amount: '+5 × 3',
    description: 'Cleaning the local · Yassine B., Mariem K., Aziz T.',
    meta: 'by CS secretary · today 12:20',
  },
  {
    id: 'secretary',
    amount: '+30',
    description: 'Subunit secretary, S1 · Hiba R. (RAS)',
    meta: 'by RAS chair · approved by SB secretary · yesterday',
  },
  {
    id: 'duplicate',
    amount: '+15',
    description: 'Organizing team · Selim A.',
    meta: 'by SB secretary',
    revokedReason: 'duplicate of an existing award',
  },
];
