import { expectChange, getDb } from '@/lib/db';
import type { NotificationItem, NotificationKind } from '@/types/notification';
import type { SubunitId } from '@/types/subunit';

// Older ones aren't shown.
const LIMIT = 50;

type NotificationRow = {
  id: string;
  kind: NotificationKind;
  host_id: SubunitId;
  subject: string;
  state: string | null;
  points: number | null;
  event_id: string | null;
  created_at: string;
  read_at: string | null;
};

/** The signed-in member's latest notifications, newest first. */
export async function fetchNotifications(): Promise<NotificationItem[]> {
  const { client, userId } = await getDb();
  const { data, error } = await client
    .from('notifications')
    .select('id, kind, host_id, subject, state, points, event_id, created_at, read_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(LIMIT);
  if (error) throw error;

  return (data as NotificationRow[]).map((row) => ({
    id: row.id,
    kind: row.kind,
    hostId: row.host_id,
    subject: row.subject,
    state: row.state,
    points: row.points,
    eventId: row.event_id,
    createdAt: row.created_at,
    isRead: row.read_at !== null,
  }));
}

export async function markNotificationRead(id: string) {
  const { client } = await getDb();
  expectChange(
    await client
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', id)
      .select('id'),
  );
}

export async function markAllNotificationsRead() {
  const { client, userId } = await getDb();
  const { error } = await client
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .is('read_at', null);
  if (error) throw error;
}
