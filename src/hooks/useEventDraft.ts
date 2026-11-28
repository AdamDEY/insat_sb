import { useState } from 'react';

import type { EventDraft } from '@/types/event-form';

/** Local state for the event form, updated one field at a time. */
export function useEventDraft(initial: EventDraft) {
  const [draft, setDraft] = useState(initial);

  function setField<K extends keyof EventDraft>(field: K, value: EventDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  return { draft, setField };
}
