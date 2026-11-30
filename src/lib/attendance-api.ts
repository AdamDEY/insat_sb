import { getDb } from '@/lib/db';
import type { Attendee, ScanDirection, ScanOutcome, ScanReport } from '@/types/attendance';

type VisitRow = {
  checked_in: string | null;
  checked_out: string | null;
  stayed_minutes: number | null;
  attended_percent: number | null;
};

type AttendeeRow = VisitRow & {
  user_id: string;
  first_name: string;
  last_name: string;
  study_field: string;
  study_year: number;
};

/** An unknown code comes back with the result alone. */
type ScanRow = Partial<Omit<AttendeeRow, 'user_id'>> & {
  result: ScanOutcome;
  ticket_code?: string;
};

function toVisit(row: Partial<VisitRow>) {
  return {
    checkedIn: row.checked_in ?? null,
    checkedOut: row.checked_out ?? null,
    stayedMinutes: row.stayed_minutes ?? null,
    attendedPercent: row.attended_percent ?? null,
  };
}

function toStudy(field: string, year: number) {
  return `${field.toUpperCase()} ${year}`;
}

/** Everyone holding a seat. Empty for anyone who doesn't manage the event. */
export async function fetchAttendance(eventId: string): Promise<Attendee[]> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('list_attendance', { target_event: eventId });
  if (error) throw error;

  return (data as AttendeeRow[]).map((row) => ({
    ...toVisit(row),
    id: row.user_id,
    name: `${row.first_name} ${row.last_name}`,
    initials: `${row.first_name.charAt(0)}${row.last_name.charAt(0)}`.toUpperCase(),
    study: toStudy(row.study_field, row.study_year),
  }));
}

/** Records a check-in or check-out, or says why it couldn't. */
export async function scanTicket(
  eventId: string,
  code: string,
  direction: ScanDirection,
): Promise<ScanReport> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('scan_ticket', {
    target_event: eventId,
    ticket: code,
    direction,
  });
  if (error) throw error;

  const row = data as ScanRow;

  return {
    ...toVisit(row),
    outcome: row.result,
    name: row.first_name ? `${row.first_name} ${row.last_name}` : undefined,
    study: row.study_field ? toStudy(row.study_field, row.study_year ?? 0) : undefined,
    ticketCode: row.ticket_code,
  };
}
