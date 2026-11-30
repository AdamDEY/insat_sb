import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

import { getFailureMessage } from '@/lib/failures';

/**
 * Runs one change and keeps the message to show if it fails. `affects` lists the cached data
 * the change makes out of date; it's fetched again before `run` resolves.
 */
export function useAction(
  affects: readonly QueryKey[],
  toMessage: (error: unknown) => string = getFailureMessage,
) {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    // Also after a failure: the refusal may mean the screen was showing something old.
    onSettled: () =>
      Promise.all(affects.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });

  /** Resolves to `true` when the change went through. */
  async function run(action: () => Promise<void>) {
    if (isPending) return false;

    try {
      await mutateAsync(action);
      return true;
    } catch {
      return false;
    }
  }

  return { run, isBusy: isPending, failure: error ? toMessage(error) : undefined };
}
