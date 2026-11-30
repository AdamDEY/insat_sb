import { expectChange, getDb } from '@/lib/db';
import { toEventItem } from '@/lib/events';
import type { EventRow, EventStatus, Registration, RegistrationStatus } from '@/types/event';
import type { EventDraft } from '@/types/event-form';
import type { SubunitId } from '@/types/subunit';

type RegistrationRow = { event_id: string; status: RegistrationStatus; ticket_code: string };

function toRegistration(row: RegistrationRow): Registration {
  return { status: row.status, ticketCode: row.ticket_code };
}

async function fetchMyRegistrations() {
  const { client, userId } = await getDb();
  // Admins can read other people's rows, so ask for our own.
  const { data, error } = await client
    .from('registrations')
    .select('event_id, status, ticket_code')
    .eq('user_id', userId);
  if (error) throw error;

  return new Map(
    (data as RegistrationRow[]).map((row) => [row.event_id, toRegistration(row)]),
  );
}

/** Every event this account may see, soonest first. */
export async function fetchEvents() {
  const { client } = await getDb();
  const [{ data, error }, mine] = await Promise.all([
    client.from('events').select('*').order('event_date').order('starts_at'),
    fetchMyRegistrations(),
  ]);
  if (error) throw error;

  return (data as EventRow[]).map((row) => toEventItem(row, mine.get(row.id)));
}

/** `null` when the event doesn't exist or isn't visible to this account. */
export async function fetchEvent(id: string) {
  const { client, userId } = await getDb();
  const [event, mine] = await Promise.all([
    client.from('events').select('*').eq('id', id).maybeSingle<EventRow>(),
    client
      .from('registrations')
      .select('event_id, status, ticket_code')
      .eq('user_id', userId)
      .eq('event_id', id)
      .maybeSingle<RegistrationRow>(),
  ]);
  if (event.error) throw event.error;
  if (mine.error) throw mine.error;

  return event.data
    ? toEventItem(event.data, mine.data ? toRegistration(mine.data) : undefined)
    : null;
}

type TicketRow = RegistrationRow & { events: EventRow };

/** The member's registrations with their events, soonest first. Saved on the phone. */
export async function fetchTickets() {
  const { client, userId } = await getDb();
  const { data, error } = await client
    .from('registrations')
    .select('event_id, status, ticket_code, events(*)')
    .eq('user_id', userId);
  if (error) throw error;

  return (data as unknown as TicketRow[])
    .map((row) => toEventItem(row.events, toRegistration(row)))
    .sort((a, b) => `${a.startsAt} ${a.time}`.localeCompare(`${b.startsAt} ${b.time}`));
}

export async function registerForEvent(id: string) {
  const { client } = await getDb();
  const { error } = await client.rpc('register_for_event', { target_event: id });
  if (error) throw error;
}

export async function cancelRegistration(id: string) {
  const { client } = await getDb();
  const { error } = await client.rpc('cancel_registration', { target_event: id });
  if (error) throw error;
}

export async function createEvent(draft: EventDraft, hostId: SubunitId, status: EventStatus) {
  const { client } = await getDb();
  const { error } = await client.from('events').insert({
    host_id: hostId,
    co_host_ids: draft.coHostIds,
    kind: draft.kind,
    status,
    title: draft.title.trim(),
    description: draft.description.trim(),
    location: draft.location.trim(),
    event_date: draft.date,
    end_date: draft.endDate ?? draft.date,
    starts_at: draft.startsAt,
    ends_at: draft.endsAt,
    seats: Number(draft.seats),
    registration_closes: draft.closes,
    has_waitlist: draft.hasWaitlist,
    what_to_bring: draft.whatToBring.trim(),
    trainers: draft.trainers.trim(),
  });
  if (error) throw error;
}

export async function setEventStatus(id: string, status: EventStatus) {
  const { client } = await getDb();
  expectChange(await client.from('events').update({ status }).eq('id', id).select('id'));
}

export async function deleteDraftEvent(id: string) {
  const { client } = await getDb();
  expectChange(await client.from('events').delete().eq('id', id).select('id'));
}
