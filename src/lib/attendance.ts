import type { Attendee, Presence, ScanMessage, ScanReport, Visit } from '@/types/attendance';

/** Below this share of a measured event, someone left early. */
const MIN_ATTENDED_PERCENT = 80;

function isEarly({ attendedPercent }: Visit) {
  return attendedPercent !== null && attendedPercent < MIN_ATTENDED_PERCENT;
}

export function getPresence(visit: Visit): Presence {
  if (!visit.checkedIn) return 'notArrived';
  if (!visit.checkedOut) return 'inRoom';

  return isEarly(visit) ? 'leftEarly' : 'checkedOut';
}

/** How many seat holders came, are still there, left, or haven't arrived. */
export function countAttendance(attendees: readonly Attendee[]) {
  const arrived = attendees.filter((person) => person.checkedIn).length;
  const left = attendees.filter((person) => person.checkedOut).length;

  return {
    registered: attendees.length,
    arrived,
    inRoom: arrived - left,
    left,
    notArrived: attendees.length - arrived,
  };
}

/** E.g. "RT 3 · 09:10 → 10:44 · 52%". */
export function describeVisit(person: Attendee) {
  if (!person.checkedIn) return `${person.study} · not scanned yet`;
  if (!person.checkedOut) return `${person.study} · in ${person.checkedIn}`;

  const percent = person.attendedPercent === null ? '' : ` · ${person.attendedPercent}%`;

  return `${person.study} · ${person.checkedIn} → ${person.checkedOut}${percent}`;
}

/** E.g. "2 h 57 min". */
export function formatStay(minutes: number) {
  const hours = Math.floor(minutes / 60);

  return hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

/** The scanner's result card. */
export function describeScan(report: ScanReport): ScanMessage {
  const { outcome, name, study, ticketCode, checkedIn, checkedOut } = report;

  switch (outcome) {
    case 'checked_in':
      return {
        tone: 'ok',
        title: `${name} · checked in`,
        detail: `${study} · ${checkedIn} · ticket ${ticketCode}`,
      };
    case 'already_checked_in':
      return {
        tone: 'warn',
        title: 'Already checked in',
        detail: `${name} scanned at ${checkedIn} · no duplicate counted`,
      };
    case 'checked_out': {
      if (isEarly(report)) {
        return {
          tone: 'warn',
          title: `Left early · ${report.attendedPercent}% attended`,
          detail: `${name} · recorded, below the ${MIN_ATTENDED_PERCENT}% bar`,
        };
      }
      const percent = report.attendedPercent === null ? '' : ` · ${report.attendedPercent}%`;

      return {
        tone: 'ok',
        title: `${name} · checked out`,
        detail: `Stayed ${formatStay(report.stayedMinutes ?? 0)}${percent}`,
      };
    }
    case 'already_checked_out':
      return {
        tone: 'warn',
        title: 'Already checked out',
        detail: `${name} left at ${checkedOut} · nothing changed`,
      };
    case 'not_checked_in':
      return {
        tone: 'error',
        title: 'No check-in found',
        detail: `${name} · switch to Check-in if they’re arriving`,
      };
    case 'waitlisted':
      return {
        tone: 'error',
        title: 'On the waitlist',
        detail: `${name} · only confirmed tickets can check in`,
      };
    case 'not_registered':
      return {
        tone: 'error',
        title: 'Not registered for this event',
        detail: 'No ticket for this event matches that code',
      };
  }
}
