import type { Status } from '@/types/status';
import type { SubunitId } from '@/types/subunit';

export type AdminProfile = {
  firstName: string;
  role: string;
  hostId: SubunitId;
  hostLabel: string;
};

export type AdminStat = { id: string; label: string; value: string };

export type AdminTask = {
  count: number;
  title: string;
  detail: string;
  actionLabel: string;
};

export type AdminEventRow = {
  id: string;
  /** ISO 8601 date */
  date: string;
  title: string;
  detail: string;
  status: Extract<Status, 'published' | 'draft' | 'closed'>;
};

export type PointsEntry = {
  id: string;
  label: string;
  points: number;
  /** The points went to each member of a group. */
  isEach?: boolean;
};
