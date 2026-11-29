import type { SubunitId } from '@/types/subunit';

export type CallStatus = 'published' | 'closed';

export type ApplicationStatus = 'under_review' | 'shortlisted' | 'accepted' | 'not_selected';

export type CallPosition = { id: string; title: string; seats: number };

export type OpenCall = {
  id: string;
  hostId: SubunitId;
  title: string;
  description: string;
  /** ISO 8601, the last day to apply. */
  applyBy: string;
  status: CallStatus;
  positions: readonly CallPosition[];
};

export type MyApplication = {
  id: string;
  positionId: string;
  positionTitle: string;
  callId: string;
  callTitle: string;
  status: ApplicationStatus;
};

export type Applicant = {
  id: string;
  positionId: string;
  status: ApplicationStatus;
  motivation: string;
  name: string;
  /** E.g. "GL · 3rd year". */
  detail: string;
  email: string;
};

export type CallDraft = {
  title: string;
  description: string;
  applyBy?: string;
  positions: { key: number; title: string; seats: string }[];
};

export type CallErrors = Partial<Record<'title' | 'applyBy' | 'positions', string>>;
