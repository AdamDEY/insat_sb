import { POINTS_RULES } from '@/data/points-rules';
import { getDb } from '@/lib/db';
import { toIsoDate } from '@/lib/date';
import { formatShortDate } from '@/lib/events';
import { getPointsInfo } from '@/lib/points';
import type { Member } from '@/types/member';
import type { AuditEntry, AwardDraft, ContributionRuleId } from '@/types/points';

type MemberRow = {
  user_id: string;
  first_name: string;
  last_name: string;
  study_field: string;
  study_year: number;
  checked_in: boolean;
};

type LogRow = {
  id: string;
  rule_id: ContributionRuleId;
  points: number;
  member_name: string;
  event_title: string | null;
  awarded_by_name: string | null;
  awarded_at: string;
  revoked_by_name: string | null;
  revoke_reason: string | null;
  can_revoke: boolean;
};

const FORMER_ADMIN = 'a former admin';

/** E.g. "30 Nov 12:20". */
function formatMoment(iso: string) {
  const moment = new Date(iso);
  const time = moment.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return `${formatShortDate(toIsoDate(moment))} ${time}`;
}

/** Up to 20 members matching a name, email or IEEE number, those at the event first. */
export async function searchMembers(search: string, eventId?: string): Promise<Member[]> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('search_members', {
    search,
    target_event: eventId ?? null,
  });
  if (error) throw error;

  return (data as MemberRow[]).map((row) => {
    const study = `${row.study_field.toUpperCase()} ${row.study_year}`;

    return {
      id: row.user_id,
      name: `${row.first_name} ${row.last_name}`,
      initials: `${row.first_name.charAt(0)}${row.last_name.charAt(0)}`.toUpperCase(),
      detail: row.checked_in ? `${study} · checked in at the event` : study,
    };
  });
}

export async function awardPoints(draft: AwardDraft) {
  const { client } = await getDb();
  const { error } = await client.rpc('award_points', {
    member_ids: draft.memberIds,
    rule: draft.ruleId,
    target_event: draft.eventId ?? null,
    note: draft.note,
  });
  if (error) throw error;
}

export async function revokeAward(id: string, reason: string) {
  const { client } = await getDb();
  const { error } = await client.rpc('revoke_award', { target_award: id, reason });
  if (error) throw error;
}

/** The branch's latest awards, newest first. Empty for anyone who isn't an admin. */
export async function fetchPointsLog(): Promise<AuditEntry[]> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('list_points_log');
  if (error) throw error;

  return (data as LogRow[]).map((row) => {
    const rule = POINTS_RULES.find((item) => item.id === row.rule_id);
    const parts = [rule?.label, row.member_name, row.event_title];

    return {
      id: row.id,
      amount: getPointsInfo(row.points).label,
      description: parts.filter(Boolean).join(' · '),
      meta: `by ${row.awarded_by_name ?? FORMER_ADMIN} · ${formatMoment(row.awarded_at)}`,
      revoked: row.revoke_reason
        ? { reason: row.revoke_reason, by: row.revoked_by_name ?? FORMER_ADMIN }
        : undefined,
      canRevoke: row.can_revoke,
    };
  });
}
