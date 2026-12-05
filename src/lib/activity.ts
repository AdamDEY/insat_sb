import { POINTS_RULES } from '@/data/points-rules';
import { SUBUNITS } from '@/data/subunits';
import { formatStay } from '@/lib/attendance';
import { toIsoDate } from '@/lib/date';
import { formatSemester, SEASON_START_MONTH } from '@/lib/points';
import type {
  ActivityEntry,
  ActivityStat,
  ActivitySummary,
  AwardRecord,
  PointsRecord,
  SubunitPoints,
} from '@/types/activity';
import type { SubunitId } from '@/types/subunit';

const HOUR_MINUTES = 60;

function getSeason(now: Date) {
  const year = now.getFullYear() - (now.getMonth() < SEASON_START_MONTH ? 1 : 0);

  return { label: `Aug ${year} – Jul ${year + 1}`, startsOn: `${year}-08-01` };
}

function wasThere(record: PointsRecord) {
  return record.checkedIn !== null;
}

/** One change to the score, whatever caused it. */
type Change = { date: string; hostId: SubunitId; entry: ActivityEntry };

function total(changes: readonly Change[]) {
  return changes.reduce((sum, change) => sum + change.entry.points, 0);
}

/** Who added the points, or why they were taken back. */
function describeAward(award: AwardRecord): ActivityEntry {
  const rule = POINTS_RULES.find((item) => item.id === award.ruleId);
  const event = award.eventTitle ? ` · ${award.eventTitle}` : '';
  const note = award.note ? ` · ${award.note}` : '';
  const host = SUBUNITS[award.hostId].name;
  const where = award.semester ? ` · ${host}` : event;
  const entry = { id: award.id, title: `${rule?.label ?? 'Points'}${where}` };
  const source = award.semester
    ? `Position · ${formatSemester(award.semester)}`
    : `Contribution · added by ${host} admin`;

  return award.revokeReason
    ? { ...entry, points: 0, detail: `Revoked: ${award.revokeReason}`, isShortfall: true }
    : { ...entry, points: award.points, detail: `${source}${note}` };
}

/** Why an event gave, cost or didn't change points. */
function describe(record: PointsRecord): ActivityEntry {
  const { eventId, title, hostId, outcome, points, checkedIn, checkedOut } = record;
  const host = SUBUNITS[hostId].name;
  const percent = record.attendedPercent === null ? '' : ` · ${record.attendedPercent}%`;
  const entry = { id: eventId, points, title };

  switch (outcome) {
    case 'attended':
      return {
        ...entry,
        detail: checkedOut
          ? `${host} · in ${checkedIn} · out ${checkedOut}${percent}`
          : `${host} · in ${checkedIn}`,
      };
    case 'left_early':
      return {
        ...entry,
        detail: `${host} · in ${checkedIn} · out ${checkedOut}${percent}, below the 80% bar`,
        isShortfall: true,
      };
    case 'no_check_out':
      return {
        ...entry,
        detail: `${host} · in ${checkedIn} · no check-out`,
        isShortfall: true,
      };
    case 'no_show':
      return { ...entry, title: `No-show · ${title}`, detail: `${host} · never checked in` };
    case 'late_cancel':
      return {
        ...entry,
        title: `Late cancellation · ${title}`,
        detail: `${host} · not cancelled 24 h ahead`,
      };
  }
}

function toStats(records: readonly PointsRecord[]): ActivityStat[] {
  const attended = records.filter(wasThere);
  const minutes = attended.reduce((sum, record) => sum + (record.stayedMinutes ?? 0), 0);
  const showUp = records.length ? `${Math.round((100 * attended.length) / records.length)}%` : '–';

  return [
    { label: 'Events', value: String(attended.length) },
    {
      label: 'In the room',
      value: minutes < HOUR_MINUTES ? formatStay(minutes) : `${Math.floor(minutes / HOUR_MINUTES)} h`,
    },
    { label: 'Show-up rate', value: showUp },
    {
      label: 'Subunits attended',
      value: String(new Set(attended.map((record) => record.hostId)).size),
    },
  ];
}

/** Hosts that gave points, highest first. */
function toSubunitPoints(changes: readonly Change[]): SubunitPoints[] {
  return [...new Set(changes.map((change) => change.hostId))]
    .map((subunitId) => ({
      subunitId,
      points: total(changes.filter((change) => change.hostId === subunitId)),
    }))
    .filter((row) => row.points > 0)
    .sort((a, b) => b.points - a.points);
}

/** Everything the activity screen shows for the current season. */
export function toActivity(
  all: { records: readonly PointsRecord[]; awards: readonly AwardRecord[] },
  now = new Date(),
) {
  const season = getSeason(now);
  const records = all.records.filter((record) => record.endsOn >= season.startsOn);
  const awards = all.awards.filter((award) => award.awardedOn >= season.startsOn);
  const changes: Change[] = [
    ...records.map((record) => ({
      date: record.endsOn,
      hostId: record.hostId,
      entry: describe(record),
    })),
    ...awards.map((award) => ({
      date: award.awardedOn,
      hostId: award.hostId,
      entry: describeAward(award),
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const month = toIsoDate(now).slice(0, 7);
  const summary: ActivitySummary = {
    season: season.label,
    score: total(changes),
    scoreThisMonth: total(changes.filter((change) => change.date.startsWith(month))),
  };

  return {
    summary,
    stats: toStats(records),
    subunits: toSubunitPoints(changes),
    history: changes.map((change) => change.entry),
  };
}
