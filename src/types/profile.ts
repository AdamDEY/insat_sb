import type { SubunitId } from '@/types/subunit';

export type BadgeKind = 'hackathon' | 'punctual' | 'explorer';

export type Badge = {
  id: string;
  label: string;
  kind: BadgeKind;
  isEarned: boolean;
};

export type MemberProfile = {
  name: string;
  firstName: string;
  initials: string;
  /** E.g. "RT · 3rd year". */
  detail: string;
  /** Left out until IEEE membership can be checked. */
  isVerifiedIeee?: boolean;
  following: readonly SubunitId[];
};

/** The columns of `public.profiles` that the app reads. */
export type ProfileRow = {
  first_name: string;
  last_name: string;
  study_field: string;
  study_year: number;
  interest_ids: SubunitId[];
};
