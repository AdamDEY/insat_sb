const LOW_SEATS_LIMIT = 10;

/** Seats line copy and colour, as set by the design. */
export function getSeatsInfo(seatsLeft: number, hasWaitlist = true) {
  if (seatsLeft <= 0) {
    return { label: hasWaitlist ? 'Full · join waitlist' : 'Full', className: 'text-danger' };
  }

  const noun = seatsLeft === 1 ? 'seat' : 'seats';

  if (seatsLeft < LOW_SEATS_LIMIT) {
    return { label: `Only ${seatsLeft} ${noun} left`, className: 'text-warning' };
  }

  return { label: `${seatsLeft} ${noun} left`, className: 'text-success' };
}
