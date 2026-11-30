import { useAction } from '@/hooks/useAction';
import { useScreenQuery } from '@/hooks/useScreenQuery';
import { getGrantFailure } from '@/lib/admins';
import { fetchAdmins, grantAdmin, removeAdmin } from '@/lib/admins-api';
import { queryKeys } from '@/lib/query-keys';
import type { SubunitId } from '@/types/subunit';

const AFFECTED = [queryKeys.admins, queryKeys.adminRoles];

const toGrantMessage = (error: unknown) =>
  getGrantFailure((error as { message?: string }).message ?? '');
const toRemoveMessage = () => 'Access couldn’t be removed. Check your connection and try again.';

/** The branch's admins, and the changes the SB board admin can make to them. */
export function useAdmins(isEnabled: boolean) {
  const { data, isError, refetch } = useScreenQuery({
    queryKey: queryKeys.admins,
    queryFn: fetchAdmins,
    enabled: isEnabled,
  });
  const granting = useAction(AFFECTED, toGrantMessage);
  const removing = useAction(AFFECTED, toRemoveMessage);

  return {
    admins: data,
    hasLoadFailed: isError,
    reload: () => void refetch(),
    /** Resolves to `true` once the access is saved. */
    grant: (subunitId: SubunitId, email: string) =>
      granting.run(() => grantAdmin(subunitId, email)),
    remove: (subunitId: SubunitId) => removing.run(() => removeAdmin(subunitId)),
    isSaving: granting.isBusy,
    failure: granting.failure ?? removing.failure,
  };
}
