import { useCallback, useEffect, useState } from 'react';

import { toMemberProfile } from '@/lib/profile';
import { supabase } from '@/lib/supabase';
import type { MemberProfile, ProfileRow } from '@/types/profile';

type ProfileState =
  | { status: 'loading' }
  | { status: 'ready'; profile: MemberProfile }
  /** The account has no profile row, e.g. it was created from the Supabase dashboard. */
  | { status: 'missing' }
  | { status: 'failed' };

async function fetchProfile(): Promise<ProfileState> {
  if (!supabase) return { status: 'failed' };

  const { data: auth } = await supabase.auth.getSession();
  if (!auth.session) return { status: 'failed' };

  const { data, error } = await supabase
    .from('profiles')
    .select('first_name, last_name, study_field, study_year, interest_ids')
    .eq('id', auth.session.user.id)
    .maybeSingle<ProfileRow>();

  if (error) return { status: 'failed' };

  return data ? { status: 'ready', profile: toMemberProfile(data) } : { status: 'missing' };
}

/** The signed-in member's profile, with a way to try again after a failure. */
export function useProfile() {
  const [state, setState] = useState<ProfileState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    fetchProfile()
      .catch((): ProfileState => ({ status: 'failed' }))
      .then((next) => {
        if (isCurrent) setState(next);
      });

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, retry };
}
