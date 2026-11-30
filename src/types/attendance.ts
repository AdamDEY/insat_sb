export type ScanDirection = 'in' | 'out';

export type ScanOutcome =
  | 'checked_in'
  | 'already_checked_in'
  | 'checked_out'
  | 'already_checked_out'
  | 'not_checked_in'
  | 'waitlisted'
  | 'not_registered';

/** One visit to an event, as the database reports it. Times are `HH:MM`. */
export type Visit = {
  checkedIn: string | null;
  checkedOut: string | null;
  stayedMinutes: number | null;
  /** Only measured for one-day workshops and trainings, once checked out. */
  attendedPercent: number | null;
};

/** Someone holding a seat at an event. */
export type Attendee = Visit & {
  id: string;
  name: string;
  initials: string;
  /** E.g. "RT 3". */
  study: string;
};

export type Presence = 'inRoom' | 'checkedOut' | 'leftEarly' | 'notArrived';

/** What a scan found. Everything but the outcome is missing for an unknown code. */
export type ScanReport = Visit & {
  outcome: ScanOutcome;
  name?: string;
  study?: string;
  ticketCode?: string;
};

export type ScanMessage = { tone: 'ok' | 'warn' | 'error'; title: string; detail: string };
