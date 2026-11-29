import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

type State<T> = {
  load: () => Promise<T>;
  /** Which try this answer belongs to. */
  attempt: number;
  data?: T;
  hasFailed: boolean;
};

/**
 * Loads data whenever the screen comes into focus. `load` must keep its identity between
 * renders (a module function or `useCallback`). A failed refresh keeps what was shown.
 */
export function useAsyncData<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>();
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;

      load().then(
        (data) => {
          // The callback must read `attempt`, or the React Compiler drops it and reload does nothing.
          if (isCurrent) setState({ load, attempt, data, hasFailed: false });
        },
        () => {
          if (!isCurrent) return;
          setState((previous) => ({
            load,
            attempt,
            data: previous?.load === load ? previous.data : undefined,
            hasFailed: true,
          }));
        },
      );

      return () => {
        isCurrent = false;
      };
    }, [load, attempt]),
  );

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const current = state?.load === load ? state : undefined;

  return { data: current?.data, hasFailed: current?.hasFailed ?? false, reload };
}
