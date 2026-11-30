import { useEffect } from 'react';
import { AppState } from 'react-native';

import { supabase } from '@/lib/supabase';

// A burst of changes, such as many registrations at once, becomes one reload.
const SETTLE_MS = 500;

let channelCount = 0;

/**
 * Calls `refresh` when rows change in these tables, and when the app returns to the
 * foreground. The tables must be in the `supabase_realtime` publication. `tables` and
 * `refresh` must keep their identity between renders.
 */
export function useLiveRefresh(tables: readonly string[], refresh: () => void) {
  useEffect(() => {
    if (!supabase) return;

    const client = supabase;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, SETTLE_MS);
    };

    // A reused name would hand back a channel that is still closing.
    channelCount += 1;
    const channel = client.channel(`live-refresh-${channelCount}`);
    for (const table of tables) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, schedule);
    }
    channel.subscribe((status) => {
      // Catches up on anything missed while connecting or reconnecting.
      if (status === 'SUBSCRIBED') schedule();
    });

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') schedule();
    });

    return () => {
      clearTimeout(timer);
      appState.remove();
      void client.removeChannel(channel);
    };
  }, [tables, refresh]);
}
