import type { Option } from '@/types/event-form';
import type { SubunitId } from '@/types/subunit';

export type SignInDraft = {
  email: string;
  password: string;
};

export type SignInErrors = Partial<Record<keyof SignInDraft, string>>;

export type SignUpDraft = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** `YYYY-MM-DD` */
  birthDate?: string;
  field?: Option;
  year?: Option;
  ieeeNumber: string;
  password: string;
  interestIds: SubunitId[];
  hasConsented: boolean;
};

/** The message to show under each field that isn't ready to send. */
export type SignUpErrors = Partial<Record<keyof SignUpDraft, string>>;
