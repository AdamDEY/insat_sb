import type { Status } from '@/types/status';

type StatusStyle = { label: string; bg: string; text: string; dot?: string };

const SUCCESS = { bg: 'bg-success-bg', text: 'text-success-strong' };
const PENDING = { bg: 'bg-warning-bg', text: 'text-warning-strong' };
const INFO = { bg: 'bg-brand-tint', text: 'text-on-tint' };
const NEUTRAL = { bg: 'bg-fill-subtle', text: 'text-ink-body' };

export const STATUSES: Record<Status, StatusStyle> = {
  confirmed: { label: 'Confirmed', ...SUCCESS },
  accepted: { label: 'Accepted', ...SUCCESS },
  published: { label: 'Published', ...SUCCESS },
  inRoom: { label: 'In room', ...SUCCESS },
  underReview: { label: 'Under review', ...PENDING },
  notArrived: { label: 'Not arrived', ...PENDING },
  new: { label: 'New', ...PENDING },
  shortlisted: { label: 'Shortlisted', ...INFO },
  closed: { label: 'Closed', ...INFO },
  leftEarly: { label: 'Left early', ...INFO },
  checkedOut: { label: 'Checked out', ...INFO },
  draft: { label: 'Draft', ...NEUTRAL },
  notSelected: { label: 'Not selected', ...NEUTRAL },
  declined: { label: 'Declined', ...NEUTRAL },
  cancelled: { label: 'Cancelled', ...NEUTRAL },
  waitlisted: { label: 'Waitlist', ...PENDING },
  live: { label: 'Live', bg: 'bg-transparent', text: 'text-danger', dot: 'bg-badge' },
};
