/** Cache keys. A short key, such as `events`, also covers everything filed under it. */
export const queryKeys = {
  profile: ['profile'],
  adminRoles: ['admin-role'],
  adminRole: (userId?: string) => ['admin-role', userId] as const,
  admins: ['admins'],
  /** Filed per account, so saved tickets are never read by another one. */
  tickets: ['tickets'],
  myTickets: (userId?: string) => ['tickets', userId] as const,
  attendance: ['attendance'],
  eventAttendance: (eventId: string) => ['attendance', eventId] as const,
  events: ['events'],
  event: (id: string) => ['events', id] as const,
  calls: ['calls'],
  call: (id: string) => ['calls', id] as const,
  applications: ['applications'],
  points: ['points'],
  ranking: ['ranking'],
  notifications: ['notifications'],
  pointsLog: ['points-log'],
  /** Holds other members' names, so it's never saved on the phone. */
  memberSearch: (search: string, eventId?: string) => ['member-search', search, eventId] as const,
  applicants: (callId: string) => ['applicants', callId] as const,
} as const;
