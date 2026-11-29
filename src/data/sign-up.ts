import type { SignUpDraft } from '@/types/auth';
import type { Option } from '@/types/event-form';
import type { SubunitId } from '@/types/subunit';

export const STUDY_FIELD_OPTIONS: readonly Option[] = [
  'RT', 'GL', 'IIA', 'IMI', 'MPI', 'CBA', 'CH', 'BIO',
].map((name) => ({ value: name.toLowerCase(), label: name }));

export const STUDY_YEAR_OPTIONS: readonly Option[] = [
  { value: '1', label: '1st year' },
  { value: '2', label: '2nd year' },
  { value: '3', label: '3rd year' },
  { value: '4', label: '4th year' },
  { value: '5', label: '5th year' },
];

/** Every host but the SB board, which isn't something to follow separately. */
export const INTEREST_SUBUNIT_IDS: readonly SubunitId[] = [
  'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie',
];

export const EMPTY_SIGN_UP: SignUpDraft = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  ieeeNumber: '',
  password: '',
  interestIds: [],
  hasConsented: false,
};
