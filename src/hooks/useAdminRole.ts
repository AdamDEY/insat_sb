import { useQuery } from '@tanstack/react-query';
import { createContext, use, useCallback, useMemo } from 'react';

import { fetchAdminRole } from '@/lib/admins-api';
import { queryClient } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';
import type { SubunitId } from '@/types/subunit';

type AdminRole = {
  /** The subunit this account administers (`sb` is the whole branch), or `null`. */
  subunitId: SubunitId | null;
  refresh: () => void;
};

export const AdminRoleContext = createContext<AdminRole>({ subunitId: null, refresh: () => {} });

/** The signed-in member's admin role, provided by the root layout. */
export function useAdminRole() {
  return use(AdminRoleContext);
}

/**
 * Loads the role for the root layout. It only decides what the app shows: row level security
 * is what protects the data. A failed refresh keeps the last known answer.
 */
export function useAdminRoleSource(userId: string | undefined): AdminRole {
  // The root layout is above the query provider, so the client is passed in.
  const { data, refetch } = useQuery(
    { queryKey: queryKeys.adminRole(userId), queryFn: fetchAdminRole, enabled: Boolean(userId) },
    queryClient,
  );
  const subunitId = userId ? (data ?? null) : null;
  const refresh = useCallback(() => void refetch(), [refetch]);

  return useMemo(() => ({ subunitId, refresh }), [subunitId, refresh]);
}
