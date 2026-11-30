import { getDb } from '@/lib/db';
import type { AwardRecord, PointsOutcome, PointsRecord } from '@/types/activity';
import type { AwardRuleId } from '@/types/points';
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

type AwardRow = {
  id: string;
  rule_id: AwardRuleId;
  semester: string | null;
  points: number;
  host_id: SubunitId;
  note: string;
  awarded_on: string;
  revoke_reason: string | null;
  events: { title: string } | null;
};

function toRecord(row: PointsRow): PointsRecord {
  return {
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
  };
}

function toAward(row: AwardRow): AwardRecord {
  return {
    id: row.id,
    ruleId: row.rule_id,
    semester: row.semester,
    points: row.points,
    hostId: row.host_id,
    eventTitle: row.events?.title ?? null,
    note: row.note,
    awardedOn: row.awarded_on,
    revokeReason: row.revoke_reason,
  };
}

/** The signed-in member's points, from attendance and from contributions. */
export async function fetchMyPoints(): Promise<{
  records: PointsRecord[];
  awards: AwardRecord[];
}> {
  const { client, userId } = await getDb();
  const [attendance, awards] = await Promise.all([
    client.rpc('my_points'),
    // Admins can read other people's rows, so ask for our own.
    client
      .from('point_awards')
      .select('id, rule_id, points, host_id, note, awarded_on, revoke_reason, semester, events(title)')
      .eq('user_id', userId)
      .order('awarded_at', { ascending: false }),
  ]);
  if (attendance.error) throw attendance.error;
  if (awards.error) throw awards.error;

  return {
    records: (attendance.data as PointsRow[]).map(toRecord),
    awards: (awards.data as unknown as AwardRow[]).map(toAward),
  };
}
