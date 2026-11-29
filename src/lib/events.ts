import { getSeatsInfo } from '@/lib/seats';
import type { EventDetails, EventSummary } from '@/types/event';

/** The two lines and the button of the registration bar. */
export function getRegistrationInfo(event: EventSummary, details: EventDetails = {}) {
  const seats = getSeatsInfo(event.seatsLeft).label;
  const registered =
    details.seats === undefined
      ? undefined
      : `${details.seats - event.seatsLeft} of ${details.seats} registered`;
  const caption = [registered, details.closes && `closes ${details.closes}`]
    .filter(Boolean)
    .join(' · ');

  return {
    headline: [details.price, seats].filter(Boolean).join(' · '),
    caption,
    actionLabel: event.isRegistered
      ? 'Registered'
      : event.seatsLeft <= 0
        ? 'Join waitlist'
        : 'Register',
  };
}
