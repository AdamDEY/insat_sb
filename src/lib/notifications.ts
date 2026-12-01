import { POINTS_RULES } from '@/data/points-rules';
import { toIsoDate } from '@/lib/date';
import { formatShortDate } from '@/lib/events';
import { getPointsInfo } from '@/lib/points';
import type { NotificationItem } from '@/types/notification';

const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const WEEK_DAYS = 7;

const DECISIONS: Record<string, string> = {
  accepted: 'Application accepted',
  shortlisted: 'You’re shortlisted',
  not_selected: 'Application not selected',
};

/** The bold opening and the rest of the sentence. */
export function describeNotification(item: NotificationItem) {
  const { kind, subject, state, points } = item;

  switch (kind) {
    case 'new_event':
      return { lead: 'New event:', text: `${subject}.` };
    case 'event_cancelled':
      return { lead: 'Event cancelled:', text: `${subject} won’t take place.` };
    case 'seat_confirmed':
      return { lead: 'A seat opened:', text: `you’re now confirmed for ${subject}.` };
    case 'application':
      return { lead: `${DECISIONS[state ?? ''] ?? 'Application updated'}:`, text: `${subject}.` };
    case 'points': {
      const rule = POINTS_RULES.find((entry) => entry.id === subject)?.label ?? 'Contribution';
      const worth = getPointsInfo(points ?? 0).label;

      return state === 'revoked'
        ? { lead: 'Points revoked:', text: `${rule} (${worth}). Activity shows why.` }
        : { lead: `${worth} points:`, text: `${rule}.` };
    }
  }
}

/** E.g. "10 min ago", "2 h ago", "Yesterday", "3 days ago" or "5 Nov". */
export function formatAge(iso: string, now = new Date()) {
  const moment = new Date(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = new Date(moment.getFullYear(), moment.getMonth(), moment.getDate());
  // Rounded, so a clock change doesn't lose a day.
  const days = Math.round((today.getTime() - day.getTime()) / (24 * HOUR_MINUTES * MINUTE_MS));

  if (days <= 0) {
    const minutes = Math.max(0, Math.floor((now.getTime() - moment.getTime()) / MINUTE_MS));

    if (minutes < 1) return 'Just now';

    return minutes < HOUR_MINUTES
      ? `${minutes} min ago`
      : `${Math.floor(minutes / HOUR_MINUTES)} h ago`;
  }
  if (days === 1) return 'Yesterday';

  return days < WEEK_DAYS ? `${days} days ago` : formatShortDate(toIsoDate(moment));
}

/** Today's notifications apart from the older ones, without empty groups. */
export function groupNotifications(items: readonly NotificationItem[], now = new Date()) {
  const today = toIsoDate(now);
  const isToday = (item: NotificationItem) => toIsoDate(new Date(item.createdAt)) === today;

  return [
    { title: 'Today', items: items.filter(isToday) },
    { title: 'Earlier', items: items.filter((item) => !isToday(item)) },
  ].filter((group) => group.items.length > 0);
}
