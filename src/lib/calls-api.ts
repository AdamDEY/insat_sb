import { STUDY_YEAR_OPTIONS } from '@/data/sign-up';
import { expectChange, getDb } from '@/lib/db';
import type { Applicant, ApplicationStatus, CallDraft, CallStatus, MyApplication, OpenCall } from '@/types/call';
import type { SubunitId } from '@/types/subunit';

type CallRow = {
  id: string;
  host_id: SubunitId;
  title: string;
  description: string;
  apply_by: string;
  status: CallStatus;
  call_positions: { id: string; title: string; seats: number; sort_order: number }[];
};

type MyApplicationRow = {
  id: string;
  position_id: string;
  status: ApplicationStatus;
  call_positions: { title: string; call_id: string; open_calls: { title: string } };
};

type ApplicantRow = {
  application_id: string;
  position_id: string;
  status: ApplicationStatus;
  motivation: string;
  first_name: string;
  last_name: string;
  study_field: string;
  study_year: number;
  email: string;
};

const CALL_COLUMNS =
  'id, host_id, title, description, apply_by, status, call_positions(id, title, seats, sort_order)';

function toOpenCall(row: CallRow): OpenCall {
  return {
    id: row.id,
    hostId: row.host_id,
    title: row.title,
    description: row.description,
    applyBy: row.apply_by,
    status: row.status,
    positions: [...row.call_positions].sort((a, b) => a.sort_order - b.sort_order),
  };
}

/** Every call, the nearest deadline first. */
export async function fetchCalls(): Promise<OpenCall[]> {
  const { client } = await getDb();
  const { data, error } = await client
    .from('open_calls')
    .select(CALL_COLUMNS)
    .order('apply_by');
  if (error) throw error;

  return (data as unknown as CallRow[]).map(toOpenCall);
}

export async function fetchMyApplications(): Promise<MyApplication[]> {
  const { client, userId } = await getDb();
  const { data, error } = await client
    .from('applications')
    .select('id, position_id, status, call_positions(title, call_id, open_calls(title))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (data as unknown as MyApplicationRow[]).map((row) => ({
    id: row.id,
    positionId: row.position_id,
    positionTitle: row.call_positions.title,
    callId: row.call_positions.call_id,
    callTitle: row.call_positions.open_calls.title,
    status: row.status,
  }));
}

/** `null` when the call doesn't exist. */
export async function fetchCall(id: string) {
  const { client } = await getDb();
  const { data, error } = await client
    .from('open_calls')
    .select(CALL_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;

  return data ? toOpenCall(data as unknown as CallRow) : null;
}

export async function applyToCall(id: string, positionIds: readonly string[], motivation: string) {
  const { client } = await getDb();
  const { error } = await client.rpc('apply_to_call', {
    target_call: id,
    position_ids: positionIds,
    motivation,
  });
  if (error) throw error;
}

export async function withdrawApplication(id: string) {
  const { client } = await getDb();
  expectChange(await client.from('applications').delete().eq('id', id).select('id'));
}

export async function createCall(draft: CallDraft, hostId: SubunitId) {
  const { client } = await getDb();
  const { error } = await client.rpc('create_open_call', {
    host_id: hostId,
    title: draft.title.trim(),
    description: draft.description.trim(),
    apply_by: draft.applyBy,
    positions: draft.positions.map((position) => ({
      title: position.title.trim(),
      seats: Number(position.seats),
    })),
  });
  if (error) throw error;
}

export async function closeCall(id: string) {
  const { client } = await getDb();
  expectChange(
    await client.from('open_calls').update({ status: 'closed' }).eq('id', id).select('id'),
  );
}

/** Empty unless this account manages the call. */
export async function fetchApplicants(callId: string): Promise<Applicant[]> {
  const { client } = await getDb();
  const { data, error } = await client.rpc('list_applicants', { target_call: callId });
  if (error) throw error;

  return (data as ApplicantRow[]).map((row) => {
    const year = STUDY_YEAR_OPTIONS.find((option) => option.value === String(row.study_year));

    return {
      id: row.application_id,
      positionId: row.position_id,
      status: row.status,
      motivation: row.motivation,
      name: `${row.first_name} ${row.last_name}`,
      detail: [row.study_field.toUpperCase(), year?.label].filter(Boolean).join(' · '),
      email: row.email,
    };
  });
}

export async function setApplicationStatus(id: string, status: ApplicationStatus) {
  const { client } = await getDb();
  expectChange(await client.from('applications').update({ status }).eq('id', id).select('id'));
}
