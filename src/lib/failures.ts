/** Messages for the errors the database raises by name. */
const MESSAGES: Record<string, string> = {
  profile_required: 'Complete your profile before doing this.',
  event_unavailable: 'This event isn’t open any more.',
  registration_closed: 'Registration has closed.',
  event_ended: 'The event is over.',
  event_full: 'The event is full.',
  event_started: 'The event has started, so this can’t be cancelled.',
  not_allowed: 'Only the admin of that subunit can do this.',
  own_award: 'You can’t award points to yourself.',
  already_awarded:
    'Someone you picked already has this award for that event or day. Nothing was added.',
  members_required: 'Pick between 1 and 100 members.',
  invalid_rule: 'Choose what they did.',
  invalid_subunit: 'Choose the subunit for this position.',
  position_taken:
    'Someone you picked already has a position in that subunit this semester. Nothing was added.',
  already_revoked: 'This award was already revoked.',
  revoke_expired: 'Awards can only be revoked within 7 days.',
  reason_required: 'Write why you’re revoking it.',
  scan_closed:
    'Scanning is open from 30 minutes before the start until 30 minutes after the end.',
  already_checked_in: 'You’ve checked in, so this can’t be cancelled.',
  call_closed: 'This call has closed.',
  invalid_positions: 'Choose at least one position.',
  position_full: 'Every seat for this position is taken.',
  deadline_passed: 'The deadline has passed.',
  admin_role:
    'Admins can’t delete their account. Ask the SB board admin to remove your admin access first.',
};

const FALLBACK = 'That didn’t work. Check your connection and try again.';

export function getFailureMessage(error: unknown) {
  const message = (error as { message?: string } | null)?.message ?? '';

  return MESSAGES[message] ?? FALLBACK;
}
