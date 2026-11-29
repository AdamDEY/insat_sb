import { useState } from 'react';

import { getFailureMessage } from '@/lib/failures';

/** Runs one change at a time and keeps the message to show if it fails. */
export function useAction() {
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string>();

  /** Resolves to `true` when the change went through. */
  async function run(action: () => Promise<void>) {
    if (isBusy) return false;

    setIsBusy(true);
    setFailure(undefined);
    try {
      await action();
      return true;
    } catch (error) {
      setFailure(getFailureMessage(error));
      return false;
    } finally {
      setIsBusy(false);
    }
  }

  return { run, isBusy, failure };
}
