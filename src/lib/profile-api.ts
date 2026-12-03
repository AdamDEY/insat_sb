import { getDb } from '@/lib/db';
import { toMemberProfile } from '@/lib/profile';
import type { ProfileRow } from '@/types/profile';

/** `null` when the account has no profile row, e.g. it was created from the dashboard. */
export async function fetchProfile() {
  const { client, userId } = await getDb();
  const { data, error } = await client
    .from('profiles')
    .select('first_name, last_name, study_field, study_year, interest_ids')
    .eq('id', userId)
    .maybeSingle<ProfileRow>();
  if (error) throw error;

  return data ? toMemberProfile(data) : null;
}

/** Deletes the signed-in account and everything that belongs to it. */
export async function deleteAccount() {
  const { client } = await getDb();
  const { error } = await client.rpc('delete_account');
  if (error) throw error;
}
