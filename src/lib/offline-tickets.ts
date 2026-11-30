import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import { queryKeys } from '@/lib/query-keys';
// Also installs `localStorage`, which is backed by SQLite on the phone.
import '@/lib/supabase';

const DAY_MS = 24 * 60 * 60 * 1000;
// A saved ticket outlives any realistic gap between registering and attending.
const MAX_AGE_MS = 180 * DAY_MS;
// Change this when the saved ticket's shape changes, so old copies are thrown away.
const SHAPE_VERSION = 'tickets-1';

export const ticketPersister = createAsyncStoragePersister({
  storage: localStorage,
  key: 'saved-tickets',
});

/**
 * Only the member's own tickets are saved on the phone. Other cached data, such as applicants
 * and admins, holds other people's details and stays in memory.
 */
export const ticketPersistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: ticketPersister,
  maxAge: MAX_AGE_MS,
  buster: SHAPE_VERSION,
  dehydrateOptions: {
    // By data rather than status: a failed refresh must not erase the saved copy.
    shouldDehydrateQuery: (query) =>
      query.queryKey[0] === queryKeys.tickets[0] && query.state.data !== undefined,
  },
};
