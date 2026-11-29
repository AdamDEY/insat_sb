import { SUBUNITS } from '@/data/subunits';
import { useAdminRole } from '@/hooks/useAdminRole';

/** Who the admin screens are acting for. */
export function useAdminHost() {
  const { subunitId } = useAdminRole();
  // The routes are guarded, so a missing role only lasts the moment before they close.
  const hostId = subunitId ?? 'sb';

  return { hostId, hostLabel: SUBUNITS[hostId].name, isBoard: subunitId === 'sb' };
}
