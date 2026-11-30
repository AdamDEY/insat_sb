/** Messages for the errors the database raises by name. */
const MESSAGES: Record<string, string> = {
  profile_required: 'Complete your profile before doing this.',
  event_unavailable: 'This event isn’t open any more.',
  registration_closed: 'Registration has closed.',
  event_ended: 'The event is over.',
  event_full: 'The event is full.',
  event_started: 'The event has started, so this can’t be cancelled.',
  call_closed: 'This call has closed.',
  invalid_positions: 'Choose at least one position.',
  position_full: 'Every seat for this position is taken.',
  deadline_passed: 'The deadline has passed.',
};

const FALLBACK = 'That didn’t work. Check your connection and try again.';

export function getFailureMessage(error: unknown) {
  const message = (error as { message?: string } | null)?.message ?? '';

  return MESSAGES[message] ?? FALLBACK;
}
