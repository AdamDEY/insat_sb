import { getDb } from '@/lib/db';
import type { PointsOutcome, PointsRecord } from '@/types/activity';
import type { SubunitId } from '@/types/subunit';

type PointsRow = {
  event_id: string;
  title: string;
  host_id: SubunitId;
  ends_on: string;
  outcome: PointsOutcome;
  points: number;
  checked_in: string | null;
  checked_out: string | null;
  stayed_minutes: number | null;
  attended_percent: number | null;
};

/** The signed-in member's points, newest first. */
export async function fetchMyPoints(): Promise<PointsRecord[]> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('my_points');
  if (error) throw error;

  return (data as PointsRow[]).map((row) => ({
    eventId: row.event_id,
    title: row.title,
    hostId: row.host_id,
    endsOn: row.ends_on,
    outcome: row.outcome,
    points: row.points,
    checkedIn: row.checked_in,
    checkedOut: row.checked_out,
    stayedMinutes: row.stayed_minutes,
    attendedPercent: row.attended_percent,
  }));
}
