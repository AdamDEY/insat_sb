import type { AwardRuleId } from '@/types/points';
import type { SubunitId } from '@/types/subunit';

export type ActivitySummary = {
  season: string;
  score: number;
  scoreThisMonth: number;
  /** Position in the TSYP ranking, and how many members are ranked. Missing until it exists. */
  rank?: number;
  rankedMembers?: number;
};

export type PointsOutcome =
  | 'attended'
  | 'left_early'
  | 'no_check_out'
  | 'no_show'
  | 'late_cancel';

/** Points an admin added by hand, as the database reports them. */
export type AwardRecord = {
  id: string;
  ruleId: AwardRuleId;
  /** Set for a position, e.g. "2026-S1". */
  semester: string | null;
  points: number;
  hostId: SubunitId;
  eventTitle: string | null;
  note: string;
  /** ISO 8601 */
  awardedOn: string;
  /** Set when the award was taken back, so it no longer counts. */
  revokeReason: string | null;
};

/** What one event did to the member's score, as the database reports it. */
export type PointsRecord = {
  eventId: string;
  title: string;
  hostId: SubunitId;
  /** ISO 8601, the event's last day. */
  endsOn: string;
  outcome: PointsOutcome;
  points: number;
  /** `HH:MM`. */
  checkedIn: string | null;
  checkedOut: string | null;
  stayedMinutes: number | null;
  attendedPercent: number | null;
};

export type ActivityStat = {
  label: string;
  value: string;
};

export type SubunitPoints = {
  subunitId: SubunitId;
  points: number;
};

export type ActivityEntry = {
  id: string;
  points: number;
  title: string;
  /** Where the points come from: the scans, or who added them. */
  detail: string;
  /** Set when the attendance fell short of the points rule. */
  isShortfall?: boolean;
};
