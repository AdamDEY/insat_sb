import { supabase, UNCONFIGURED_MESSAGE } from '@/lib/supabase';

/** The client and the signed-in member's id, or a thrown error. */
export async function getDb() {
  if (!supabase) throw new Error(UNCONFIGURED_MESSAGE);

  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('signed_out');

  return { client: supabase, userId: data.session.user.id };
}

/** Row level security makes a refused change affect nothing instead of failing. */
export function expectChange(result: { data: unknown[] | null; error: unknown }) {
  if (result.error) throw result.error;
  if (!result.data?.length) throw new Error('nothing_changed');
}
