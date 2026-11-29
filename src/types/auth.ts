import type { Option } from '@/types/event-form';
import type { SubunitId } from '@/types/subunit';

export type SignInDraft = {
  email: string;
  password: string;
};

export type SignUpDraft = {
  fullName: string;
  email: string;
  field?: Option;
  year?: Option;
  ieeeNumber: string;
  password: string;
  interestIds: SubunitId[];
  hasConsented: boolean;
};
