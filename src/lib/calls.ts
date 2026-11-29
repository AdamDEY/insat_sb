import { toIsoDate } from '@/lib/date';
import { formatShortDate } from '@/lib/events';
import type { ApplicationStatus, CallDraft, CallErrors, OpenCall } from '@/types/call';
import type { Status } from '@/types/status';

const MAX_SEATS = 500;

export const APPLICATION_STATUS_PILLS: Record<ApplicationStatus, Status> = {
  under_review: 'underReview',
  shortlisted: 'shortlisted',
  accepted: 'accepted',
  not_selected: 'notSelected',
};

/** Still taking applications. */
export function isCallOpen(call: OpenCall, today = toIsoDate(new Date())) {
  return call.status === 'published' && call.applyBy >= today;
}

/** E.g. "6 positions · 18 seats · apply by 8 Dec". */
export function getCallMeta(call: OpenCall) {
  const positions = call.positions.length;
  const seats = call.positions.reduce((total, position) => total + position.seats, 0);

  return [
    `${positions} ${positions === 1 ? 'position' : 'positions'}`,
    `${seats} ${seats === 1 ? 'seat' : 'seats'}`,
    `apply by ${formatShortDate(call.applyBy)}`,
  ].join(' · ');
}

export function getCallErrors(draft: CallDraft, today = toIsoDate(new Date())): CallErrors {
  const errors: CallErrors = {};
  const isReady = draft.positions.every((position) => {
    const seats = Number(position.seats);

    return position.title.trim() && Number.isInteger(seats) && seats >= 1 && seats <= MAX_SEATS;
  });

  if (!draft.title.trim()) errors.title = 'Enter a title';
  if (!draft.applyBy) errors.applyBy = 'Choose the last day to apply';
  else if (draft.applyBy < today) errors.applyBy = 'Choose today or later';
  if (draft.positions.length === 0 || !isReady) {
    errors.positions = `Give every position a name and 1 to ${MAX_SEATS} seats`;
  }

  return errors;
}
