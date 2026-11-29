import { SUBUNITS } from '@/data/subunits';
import { ADMIN_POSITION } from '@/data/team';
import type { SubunitId } from '@/types/subunit';
import type { AdminRow, TeamGroupData } from '@/types/team';

const FAILURES: Record<string, string> = {
  member_not_found: 'No member uses this email. They need to create an account first.',
  already_admin: 'This member is already an admin. Remove that access first.',
  not_allowed: 'Only the SB board admin can give access.',
};

/** What to tell the admin when giving access fails. */
export function getGrantFailure(message: string) {
  return FAILURES[message] ?? 'Access couldn’t be given. Check your connection and try again.';
}

/** One group per subunit that has an admin, the SB board first. */
export function toTeamGroups(rows: readonly AdminRow[]): TeamGroupData[] {
  return (Object.keys(SUBUNITS) as SubunitId[]).flatMap((hostId) => {
    const admins = rows
      .filter((row) => row.subunit_id === hostId)
      .map((row) => ({
        id: row.user_id,
        name: `${row.first_name} ${row.last_name}`,
        initials: `${row.first_name.charAt(0)}${row.last_name.charAt(0)}`.toUpperCase(),
        email: row.email,
        position: ADMIN_POSITION,
      }));

    return admins.length > 0 ? [{ hostId, title: SUBUNITS[hostId].name, admins }] : [];
  });
}
