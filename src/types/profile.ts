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
  initials: string;
  /** E.g. "RT · 3rd year". */
  detail: string;
  isVerifiedIeee: boolean;
  badges: readonly Badge[];
  following: readonly SubunitId[];
  applicationsUnderReview: number;
  certificatesAvailable: number;
  showsNameInRankings: boolean;
};
