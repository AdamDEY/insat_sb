import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

// How long an answer counts as fresh. Live updates and the app's own changes mark it old sooner.
const STALE_MS = 30_000;

/** The one cache every screen shares. It's emptied when the account changes. */
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: STALE_MS, retry: 1 } },
});

// React Native has no window focus, so coming back to the app counts instead.
AppState.addEventListener('change', (state) => {
  focusManager.setFocused(state === 'active');
});
