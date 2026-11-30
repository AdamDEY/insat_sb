import { SUBUNITS } from '@/data/subunits';
import type { Option } from '@/types/event-form';
import type { SubunitId } from '@/types/subunit';

/** The one position that comes with admin access, in the branch and in each subunit. */
export const ADMIN_POSITION = 'Vice Chair TA';
export const ADMIN_POSITION_LONG = 'Vice Chair Technical Activities';

/** Every host but the SB board, whose admin can't be changed from the app. */
export const SUBUNIT_OPTIONS: readonly Option[] = (
  ['cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie'] satisfies SubunitId[]
).map((id) => ({ value: id, label: SUBUNITS[id].name }));

/** Every host, the SB board first. */
export const HOST_OPTIONS: readonly Option[] = [
  { value: 'sb', label: SUBUNITS.sb.name },
  ...SUBUNIT_OPTIONS,
];
