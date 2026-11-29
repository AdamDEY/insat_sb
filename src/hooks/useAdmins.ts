import { useCallback, useEffect, useState } from 'react';

import { getGrantFailure } from '@/lib/admins';
import { supabase, UNCONFIGURED_MESSAGE } from '@/lib/supabase';
import type { SubunitId } from '@/types/subunit';
import type { AdminRow } from '@/types/team';

/** The branch's admins, and the changes the SB board admin can make to them. */
export function useAdmins(isEnabled: boolean) {
  const [admins, setAdmins] = useState<AdminRow[]>();
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [failure, setFailure] = useState<string>();

  useEffect(() => {
    if (!supabase || !isEnabled) return;

    let isCurrent = true;

    supabase.rpc('list_admins').then(({ data, error }) => {
      if (!isCurrent) return;
      setHasLoadFailed(error !== null);
      if (!error) setAdmins(data as AdminRow[]);
    });

    return () => {
      isCurrent = false;
    };
  }, [isEnabled, attempt]);

  const reload = useCallback(() => {
    setHasLoadFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  /** Resolves to `true` once the access is saved. */
  async function grant(subunitId: SubunitId, email: string) {
    if (!supabase) {
      setFailure(UNCONFIGURED_MESSAGE);
      return false;
    }

    setIsSaving(true);
    setFailure(undefined);
    const { error } = await supabase.rpc('grant_admin', {
      target_subunit: subunitId,
      target_email: email,
    });
    setIsSaving(false);

    if (error) {
      setFailure(getGrantFailure(error.message));
      return false;
    }

    reload();
    return true;
  }

  async function remove(subunitId: SubunitId) {
    if (!supabase) return;

    setFailure(undefined);
    const { error } = await supabase.from('admin_roles').delete().eq('subunit_id', subunitId);

    if (error) setFailure('Access couldn’t be removed. Check your connection and try again.');
    reload();
  }

  return { admins, hasLoadFailed, reload, grant, remove, isSaving, failure };
}
