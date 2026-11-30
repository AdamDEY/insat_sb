import { useScreenQuery } from '@/hooks/useScreenQuery';
import { fetchProfile } from '@/lib/profile-api';
import { queryKeys } from '@/lib/query-keys';
import type { MemberProfile } from '@/types/profile';

type ProfileState =
  | { status: 'loading' }
  | { status: 'ready'; profile: MemberProfile }
  /** The account has no profile row. */
  | { status: 'missing' }
  | { status: 'failed' };

/** The signed-in member's profile, with a way to try again after a failure. */
export function useProfile() {
  const { data, isError, isFetching, refetch } = useScreenQuery({
    queryKey: queryKeys.profile,
    queryFn: fetchProfile,
  });
  let state: ProfileState;

  if (data) state = { status: 'ready', profile: data };
  else if (data === null) state = { status: 'missing' };
  else if (isError && !isFetching) state = { status: 'failed' };
  else state = { status: 'loading' };

  return { ...state, retry: () => void refetch() };
}
