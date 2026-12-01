import type { SubunitId } from '@/types/subunit';

/** One line of the TSYP ranking. */
export type RankedMember = {
  /** Members level on score and tie-breakers share a place. */
  place: number;
  name: string;
  /** Up to two subunits, the one that gave the most points first. */
  subunitIds: readonly SubunitId[];
  score: number;
  isMe: boolean;
};

export type Ranking = {
  /** The top of the ranking, plus the member's own line if it's further down. */
  members: readonly RankedMember[];
  /** How many members are ranked in all. */
  total: number;
  /** Missing while their score isn't above zero. */
  me?: RankedMember;
};
