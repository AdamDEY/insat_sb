import { expectChange, getDb } from '@/lib/db';
import type { SubunitId } from '@/types/subunit';
import type { AdminRow } from '@/types/team';

/** The subunit this account administers (`sb` is the whole branch), or `null`. */
export async function fetchAdminRole() {
  const { client, userId } = await getDb();
  const { data, error } = await client
    .from('admin_roles')
    .select('subunit_id')
    .eq('user_id', userId)
    .maybeSingle<{ subunit_id: SubunitId }>();
  if (error) throw error;

  return data?.subunit_id ?? null;
}

/** Empty unless this account is the SB board admin. */
export async function fetchAdmins() {
  const { client } = await getDb();
  const { data, error } = await client.rpc('list_admins');
  if (error) throw error;

  return data as AdminRow[];
}

export async function grantAdmin(subunitId: SubunitId, email: string) {
  const { client } = await getDb();
  const { error } = await client.rpc('grant_admin', {
    target_subunit: subunitId,
    target_email: email,
  });
  if (error) throw error;
}

export async function removeAdmin(subunitId: SubunitId) {
  const { client } = await getDb();
  expectChange(
    await client.from('admin_roles').delete().eq('subunit_id', subunitId).select('subunit_id'),
  );
}
