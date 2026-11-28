import type { Member } from '@/types/member';

/** Case-insensitive match on name. Email and IEEE number need real member records. */
export function filterMembers(members: readonly Member[], query: string) {
  const needle = query.trim().toLowerCase();

  return needle ? members.filter((member) => member.name.toLowerCase().includes(needle)) : members;
}
