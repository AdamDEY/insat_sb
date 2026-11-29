import type { Status } from '@/types/status';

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
  status: Extract<Status, 'published' | 'draft' | 'closed' | 'cancelled'>;
};

export type PointsEntry = {
  id: string;
  label: string;
  points: number;
  /** The points went to each member of a group. */
  isEach?: boolean;
};
