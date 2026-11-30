import { parseDate, toIsoDate } from '@/lib/date';
import { getSeatsInfo } from '@/lib/seats';
import type { AdminEventRow } from '@/types/admin';
import type { EventItem, EventRow, Registration } from '@/types/event';
import type { EventDraft, EventErrors } from '@/types/event-form';
import type { FeaturedEvent } from '@/types/feed';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_SEATS = 5000;
/** How long before the start, and after the end, tickets can be scanned. */
export const SCAN_MARGIN_MINUTES = 30;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const LATE_CANCEL_HOURS = 24;

/** Turns a database row, plus the member's own registration, into what screens show. */
export function toEventItem(row: EventRow, registration?: Registration): EventItem {
  return {
    id: row.id,
    hostId: row.host_id,
    coHostIds: row.co_host_ids,
    kind: row.kind,
    status: row.status,
    title: row.title,
    description: row.description,
    location: row.location,
    startsAt: row.event_date,
    endsOn: row.end_date,
    // The database adds seconds.
    time: `${row.starts_at.slice(0, 5)}–${row.ends_at.slice(0, 5)}`,
    seats: row.seats,
    seatsLeft: Math.max(0, row.seats - row.confirmed_count),
    confirmedCount: row.confirmed_count,
    waitlistCount: row.waitlist_count,
    registrationCloses: row.registration_closes,
    hasWaitlist: row.has_waitlist,
    whatToBring: row.what_to_bring,
    trainers: row.trainers,
    registration,
    isRegistered: registration?.status === 'confirmed',
    isWaitlisted: registration?.status === 'waitlisted',
  };
}

/** Whether the end time on the last day has passed. */
export function hasEnded(event: EventItem, now = new Date()) {
  return now >= toDateTime(event.endsOn, event.time.slice(-5));
}

/** Published and not over yet. */
export function isUpcoming(event: EventItem, now = new Date()) {
  return event.status === 'published' && !hasEnded(event, now);
}

/** Whether a registered member's ticket can be used. */
export function getTicketStatus(event: EventItem) {
  if (event.status === 'cancelled') return 'cancelled';

  return event.isWaitlisted ? 'waitlisted' : 'confirmed';
}

/** When scanning opens and closes. The database enforces the same window. */
export function getScanWindow(event: EventItem) {
  const margin = SCAN_MARGIN_MINUTES * MINUTE_MS;

  return {
    opens: new Date(toDateTime(event.startsAt, event.time.slice(0, 5)).getTime() - margin),
    closes: new Date(toDateTime(event.endsOn, event.time.slice(-5)).getTime() + margin),
  };
}

/** Whether tickets can be scanned: a published event, inside its window. */
export function isScanOpen(event: EventItem, now = new Date()) {
  if (event.status !== 'published') return false;

  const { opens, closes } = getScanWindow(event);

  return now >= opens && now <= closes;
}

/** Why the scanner is closed. */
export function getScanClosedMessage(event: EventItem, now = new Date()) {
  if (event.status !== 'published') return 'Only a published event can be scanned.';

  const { opens, closes } = getScanWindow(event);

  if (now > closes) return 'Scanning has closed for this event.';

  const time = opens.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return `Scanning opens at ${time} on ${formatShortDate(toIsoDate(opens))}.`;
}

/** Whether giving up the seat now counts as a no-show: confirmed, and under 24 hours ahead. */
export function isLateCancellation(event: EventItem, now = new Date()) {
  const start = toDateTime(event.startsAt, event.time.slice(0, 5)).getTime();

  return Boolean(event.isRegistered) && now.getTime() > start - LATE_CANCEL_HOURS * HOUR_MS;
}

/** What the featured card at the top of Home shows. */
export function toFeaturedEvent(event: EventItem): FeaturedEvent {
  const end = event.endsOn === event.startsAt ? '' : ` – ${formatShortDate(event.endsOn)}`;

  return {
    hostId: event.hostId,
    kind: event.kind,
    kindLabel: 'Hackathon',
    title: event.title,
    meta: `${formatShortDate(event.startsAt)}${end} · ${event.location}`,
    spotsTaken: event.confirmedCount,
    spots: event.seats,
    closes: `Closes ${formatShortDate(event.registrationCloses)}`,
  };
}

/** One line of the admin's event list. */
export function toAdminEventRow(event: EventItem, now = new Date()): AdminEventRow {
  const registered = `${event.confirmedCount} / ${event.seats} registered`;
  const waitlist = event.waitlistCount > 0 ? ` · ${event.waitlistCount} on waitlist` : '';

  return {
    id: event.id,
    date: event.startsAt,
    title: event.title,
    detail:
      event.status === 'draft' ? 'Not visible to members yet' : `${registered}${waitlist}`,
    status: event.status === 'published' && hasEnded(event, now) ? 'closed' : event.status,
  };
}

/** E.g. "5 Dec". */
export function formatShortDate(isoDate: string) {
  const date = parseDate(isoDate);

  return `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })}`;
}

/** The two lines of the registration bar, and what its button does. */
export function getRegistrationInfo(event: EventItem, now = new Date()) {
  const today = toIsoDate(now);
  const isOpen = event.status === 'published' && today <= event.registrationCloses;
  const hasStarted = now >= toDateTime(event.startsAt, event.time.slice(0, 5));
  const caption = `${event.confirmedCount} of ${event.seats} registered · closes ${formatShortDate(event.registrationCloses)}`;
  const headline = getSeatsInfo(event.seatsLeft, event.hasWaitlist).label;

  if (event.status === 'cancelled') {
    return { headline: 'Event cancelled', caption, actionLabel: 'Cancelled', action: null };
  }

  if (event.registration) {
    return {
      headline: event.isWaitlisted ? 'You’re on the waitlist' : 'You’re registered',
      caption: `Ticket ${event.registration.ticketCode}`,
      actionLabel: hasStarted ? 'Registered' : 'Cancel',
      action: hasStarted ? null : ('cancel' as const),
    };
  }

  if (hasEnded(event, now)) {
    return { headline: 'Event over', caption, actionLabel: 'Closed', action: null };
  }

  if (!isOpen) {
    return { headline: 'Registration closed', caption, actionLabel: 'Closed', action: null };
  }

  const isFull = event.seatsLeft <= 0;

  if (isFull && !event.hasWaitlist) {
    return { headline, caption, actionLabel: 'Full', action: null };
  }

  return {
    headline,
    caption,
    actionLabel: isFull ? 'Join waitlist' : 'Register',
    action: 'register' as const,
  };
}

/** A local date and `HH:MM` time as one moment. */
function toDateTime(isoDate: string, time: string) {
  const moment = parseDate(isoDate);
  const [hours, minutes] = time.split(':').map(Number);
  moment.setHours(hours, minutes);

  return moment;
}

/** The message to show under each field that isn't ready to save. */
export function getEventErrors(draft: EventDraft, today = toIsoDate(new Date())): EventErrors {
  const errors: EventErrors = {};
  const seats = Number(draft.seats);
  const endDate = draft.endDate ?? draft.date;

  if (!draft.title.trim()) errors.title = 'Enter a title';
  if (!draft.location.trim()) errors.location = 'Enter a location';
  if (!draft.date) errors.date = 'Choose a date';
  else if (draft.date < today) errors.date = 'Choose today or later';
  if (draft.date && endDate && endDate < draft.date) {
    errors.endDate = 'The end can’t be before the start';
  }
  if (!TIME_PATTERN.test(draft.startsAt)) errors.startsAt = 'Use HH:MM';
  if (!TIME_PATTERN.test(draft.endsAt)) errors.endsAt = 'Use HH:MM';
  else if (endDate === draft.date && draft.endsAt <= draft.startsAt) {
    errors.endsAt = 'End after the start';
  }
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    errors.seats = `1 to ${MAX_SEATS}`;
  }
  if (!draft.closes) errors.closes = 'Choose the last day to register';
  else if (draft.date && draft.closes > draft.date) {
    errors.closes = 'Close on or before the event date';
  }

  return errors;
}
