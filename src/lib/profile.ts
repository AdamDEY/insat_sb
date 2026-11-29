import { STUDY_YEAR_OPTIONS } from '@/data/sign-up';
import type { MemberProfile, ProfileRow } from '@/types/profile';

/** Turns a `profiles` row into what the profile screen shows. */
export function toMemberProfile(row: ProfileRow): MemberProfile {
  const firstName = row.first_name.trim();
  const lastName = row.last_name.trim();
  const year = STUDY_YEAR_OPTIONS.find((option) => option.value === String(row.study_year));

  return {
    name: `${firstName} ${lastName}`,
    firstName,
    initials: `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase(),
    detail: [row.study_field.toUpperCase(), year?.label].filter(Boolean).join(' · '),
    following: row.interest_ids,
  };
}
