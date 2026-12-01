import type { SubunitId } from '@/types/subunit';

export type NotificationKind =
  | 'new_event'
  | 'event_cancelled'
  | 'seat_confirmed'
  | 'application'
  | 'points';

/** Something that happened to the member, as the database recorded it. */
export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  hostId: SubunitId;
  /** The event or position it's about, or the points rule. */
  subject: string;
  /** The application's new status, or "added" or "revoked" for points. */
  state: string | null;
  points: number | null;
  eventId: string | null;
  /** ISO 8601 */
  createdAt: string;
  isRead: boolean;
};
