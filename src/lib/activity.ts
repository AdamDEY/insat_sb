import { SUBUNITS } from '@/data/subunits';
import { formatStay } from '@/lib/attendance';
import { toIsoDate } from '@/lib/date';
import type {
  ActivityEntry,
  ActivityStat,
  ActivitySummary,
  PointsRecord,
  SubunitPoints,
} from '@/types/activity';

/** A season starts on 1 September, as `Date` numbers months. */
const SEASON_START_MONTH = 8;
const HOUR_MINUTES = 60;

function getSeason(now: Date) {
  const year = now.getFullYear() - (now.getMonth() < SEASON_START_MONTH ? 1 : 0);

  return { label: `Sep ${year} – Jun ${year + 1}`, startsOn: `${year}-09-01` };
}

function wasThere(record: PointsRecord) {
  return record.checkedIn !== null;
}

function total(records: readonly PointsRecord[]) {
  return records.reduce((sum, record) => sum + record.points, 0);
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
    { label: 'Subunits', value: String(new Set(attended.map((record) => record.hostId)).size) },
  ];
}

/** Hosts that gave points, highest first. */
function toSubunitPoints(records: readonly PointsRecord[]): SubunitPoints[] {
  return [...new Set(records.map((record) => record.hostId))]
    .map((subunitId) => ({
      subunitId,
      points: total(records.filter((record) => record.hostId === subunitId)),
    }))
    .filter((row) => row.points > 0)
    .sort((a, b) => b.points - a.points);
}

/** Everything the activity screen shows for the current season. Records come newest first. */
export function toActivity(all: readonly PointsRecord[], now = new Date()) {
  const season = getSeason(now);
  const records = all.filter((record) => record.endsOn >= season.startsOn);
  const month = toIsoDate(now).slice(0, 7);
  const summary: ActivitySummary = {
    season: season.label,
    score: total(records),
    scoreThisMonth: total(records.filter((record) => record.endsOn.startsWith(month))),
  };

  return {
    summary,
    stats: toStats(records),
    subunits: toSubunitPoints(records),
    history: records.map(describe),
  };
}
