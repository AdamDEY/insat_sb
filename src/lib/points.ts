import type { AwardRuleId, PositionRuleId } from '@/types/points';

/** Semester 1 starts in August, as `Date` numbers months. */
export const SEASON_START_MONTH = 7;

export function isPositionRule(ruleId: AwardRuleId): ruleId is PositionRuleId {
  return ruleId === 'sb-board' || ruleId === 'chair' || ruleId === 'committee';
}

/** The semester a day falls in, named as the database does: e.g. "2026-S2". */
export function getSemester(day: Date) {
  const isFirst = day.getMonth() >= SEASON_START_MONTH;

  return `${day.getFullYear() - (isFirst ? 0 : 1)}-S${isFirst ? 1 : 2}`;
}

/** E.g. "Aug–Dec 2026" or "Jan–Jul 2027". */
export function formatSemester(semester: string) {
  const [year, half] = semester.split('-');

  return half === 'S1' ? `Aug–Dec ${year}` : `Jan–Jul ${Number(year) + 1}`;
}

/** Signed points with a true minus sign, coloured by outcome. */
export function getPointsInfo(points: number) {
  if (points > 0) {
    return { label: `+${points}`, className: 'text-success' };
  }

  if (points < 0) {
    return { label: `−${Math.abs(points)}`, className: 'text-danger' };
  }

  return { label: '0', className: 'text-muted' };
}
