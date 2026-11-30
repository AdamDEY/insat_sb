import { keepPreviousData } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useScreenQuery } from '@/hooks/useScreenQuery';
import { searchMembers } from '@/lib/points-api';
import { queryKeys } from '@/lib/query-keys';

// Waits for a pause in typing before asking the database.
const TYPING_PAUSE_MS = 300;

/** Members matching what an admin has typed, keeping the last results while loading. */
export function useMemberSearch(search: string, eventId?: string) {
  const [settled, setSettled] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(search), TYPING_PAUSE_MS);

    return () => clearTimeout(timer);
  }, [search]);

  return useScreenQuery({
    queryKey: queryKeys.memberSearch(settled.trim(), eventId),
    queryFn: () => searchMembers(settled.trim(), eventId),
    placeholderData: keepPreviousData,
  });
}
