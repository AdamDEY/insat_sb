// Sample content from the design canvas, screen 11.
import type { MemberProfile } from '@/types/profile';

export const PROFILE: MemberProfile = {
  name: 'Yassine Ben Ali',
  initials: 'YB',
  detail: 'RT · 3rd year',
  isVerifiedIeee: true,
  badges: [
    { id: 'first-hackathon', label: 'First hackathon', kind: 'hackathon', isEarned: true },
    { id: 'never-late', label: 'Never late', kind: 'punctual', isEarned: true },
    { id: 'five-subunits', label: '5 subunits', kind: 'explorer', isEarned: true },
    { id: 'all-subunits', label: 'All 8 subunits', kind: 'explorer', isEarned: false },
  ],
  following: ['cs', 'ras', 'wie'],
  applicationsUnderReview: 1,
  certificatesAvailable: 9,
  showsNameInRankings: true,
};
