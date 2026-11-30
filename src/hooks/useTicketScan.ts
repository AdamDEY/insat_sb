import { useRef, useState } from 'react';

import { useAction } from '@/hooks/useAction';
import { describeScan } from '@/lib/attendance';
import { scanTicket } from '@/lib/attendance-api';
import { getFailureMessage } from '@/lib/failures';
import { queryKeys } from '@/lib/query-keys';
import type { ScanDirection, ScanMessage } from '@/types/attendance';

// The camera reads a code many times a second; the same one counts again only after this.
const REPEAT_PAUSE_MS = 4000;

/** Sends scanned or typed codes to the database, one at a time, and keeps the last result. */
export function useTicketScan(eventId: string) {
  const { run } = useAction([queryKeys.eventAttendance(eventId)]);
  const [result, setResult] = useState<ScanMessage>();
  const [isChecking, setIsChecking] = useState(false);
  // Refs, because the camera calls again before React has rendered.
  const isSending = useRef(false);
  const recent = useRef({ key: '', at: 0 });

  /** Resolves to `true` when the database answered, whatever it found. */
  async function submit(code: string, direction: ScanDirection) {
    if (isSending.current) return false;

    isSending.current = true;
    setIsChecking(true);
    setResult(undefined);
    let wasAnswered = false;
    await run(async () => {
      try {
        setResult(describeScan(await scanTicket(eventId, code, direction)));
        wasAnswered = true;
      } catch (error) {
        setResult({ tone: 'error', title: 'Not recorded', detail: getFailureMessage(error) });
      }
    });
    recent.current = { key: `${direction} ${code}`, at: Date.now() };
    isSending.current = false;
    setIsChecking(false);

    return wasAnswered;
  }

  /** For the camera, which keeps seeing a code for as long as it's held up. */
  function submitSeen(code: string, direction: ScanDirection) {
    const { key, at } = recent.current;
    if (key === `${direction} ${code}` && Date.now() - at < REPEAT_PAUSE_MS) {
      recent.current.at = Date.now();
      return;
    }
    void submit(code, direction);
  }

  return {
    result,
    isChecking,
    submit,
    submitSeen,
    clear: () => setResult(undefined),
  };
}
