import type { SubunitId } from '@/types/subunit';

export type Permission = {
  id: string;
  label: string;
  detail: string;
  /** Reserved for the SB board, so it can't be granted here. */
  isBoardOnly?: boolean;
};

export type TeamAdmin = {
  id: string;
  name: string;
  initials: string;
  email: string;
  position: string;
};

export type TeamGroupData = {
  hostId: SubunitId;
  title: string;
  admins: readonly TeamAdmin[];
};
