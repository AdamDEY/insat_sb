import type { SubunitId } from '@/types/subunit';

export type ActivitySummary = {
  season: string;
  score: number;
  scoreThisMonth: number;
  /** Position in the TSYP ranking, and how many members are ranked. */
  rank: number;
  rankedMembers: number;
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
