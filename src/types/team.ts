import type { SubunitId } from '@/types/subunit';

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

/** A row returned by the `list_admins` database function. */
export type AdminRow = {
  subunit_id: SubunitId;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
};
