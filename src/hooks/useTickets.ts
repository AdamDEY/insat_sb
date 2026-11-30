import { useScreenQuery } from '@/hooks/useScreenQuery';
import { useUserId } from '@/hooks/useUserId';
import { ticketsQuery } from '@/lib/tickets-query';

/** The member's tickets. The last answer is saved on the phone and shows without a connection. */
export function useTickets() {
  return useScreenQuery(ticketsQuery(useUserId()));
}
