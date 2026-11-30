import type { SubunitId } from '@/types/subunit';

export type PointsSource = 'attendance' | 'contribution' | 'position';

export type PointsRule = {
  id: string;
  source: PointsSource;
  label: string;
  points: number;
  /** What one award covers, e.g. "per session". Only for points added by hand. */
  unit?: string;
  /** Condition or examples shown in the rulebook, where there is no unit. */
  detail?: string;
};

export type ContributionRuleId = 'lead' | 'trainer' | 'organizer' | 'media' | 'logistics';

export type PositionRuleId = 'sb-board' | 'chair' | 'committee';

/** The rules an admin can award by hand. */
export type AwardRuleId = ContributionRuleId | PositionRuleId;

export type AuditEntry = {
  id: string;
  /** Points as logged, e.g. "+5". */
  amount: string;
  description: string;
  /** Who added it and when. */
  meta: string;
  /** Set when the award was taken back: why, and by whom. */
  revoked?: { reason: string; by: string };
  /** Whether this admin may still take it back. */
  canRevoke: boolean;
};

/** Points to give to one or several members. */
export type AwardDraft = {
  memberIds: readonly string[];
  note: string;
} & (
  | {
      ruleId: ContributionRuleId;
      /** Missing for club work outside an event. */
      eventId?: string;
    }
  | {
      ruleId: PositionRuleId;
      /** Where the position is held. */
      subunitId: SubunitId;
    }
);
