import { createContext, use } from 'react';

export const UserIdContext = createContext<string | undefined>(undefined);

/** The signed-in member's id, provided by the root layout. Works without a connection. */
export function useUserId() {
  return use(UserIdContext);
}
