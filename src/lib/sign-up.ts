import type { SignUpDraft, SignUpErrors } from '@/types/auth';

// Only INSAT addresses for now. Checked in the app; the database doesn't enforce it.
const EMAIL_PATTERN = /^[^\s@]+@insat\.ucar\.tn$/i;
// Optional "+", then 8 to 15 digits (a local Tunisian number up to the international maximum).
const PHONE_PATTERN = /^\+?\d{8,15}$/;
// Supabase's default minimum. The project setting has the final say.
const MIN_PASSWORD_LENGTH = 6;

/** Drops the spaces, dots, dashes and brackets people type in phone numbers. */
function normalizePhone(phone: string) {
  return phone.replace(/[\s().-]/g, '');
}

/** Everything but the IEEE number and the subunits is required. */
export function getSignUpErrors(draft: SignUpDraft): SignUpErrors {
  const errors: SignUpErrors = {};

  if (!draft.firstName.trim()) errors.firstName = 'Enter your first name';
  if (!draft.lastName.trim()) errors.lastName = 'Enter your last name';
  if (!EMAIL_PATTERN.test(draft.email.trim())) errors.email = 'Use your @insat.ucar.tn email';
  if (!PHONE_PATTERN.test(normalizePhone(draft.phone))) {
    errors.phone = 'Enter a valid phone number';
  }
  if (!draft.birthDate) errors.birthDate = 'Choose your birth date';
  if (!draft.field) errors.field = 'Choose your field';
  if (!draft.year) errors.year = 'Choose your year';
  if (draft.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  }

  return errors;
}

/** The Supabase sign-up request. A database trigger copies `data` into `public.profiles`. */
export function toSignUpCredentials(draft: SignUpDraft) {
  return {
    email: draft.email.trim(),
    password: draft.password,
    options: {
      data: {
        first_name: draft.firstName.trim(),
        last_name: draft.lastName.trim(),
        phone: normalizePhone(draft.phone),
        birth_date: draft.birthDate,
        study_field: draft.field?.value,
        study_year: Number(draft.year?.value),
        ieee_number: draft.ieeeNumber.trim(),
        interest_ids: draft.interestIds,
        has_consented: draft.hasConsented,
      },
    },
  };
}
