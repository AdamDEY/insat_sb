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

export type AuditEntry = {
  id: string;
  /** Points as logged, e.g. "+5 × 3". */
  amount: string;
  description: string;
  /** Who made the change and when. */
  meta: string;
  /** Set when the award was taken back. */
  revokedReason?: string;
};
