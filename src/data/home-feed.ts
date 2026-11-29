// Sample content from the design canvas, screen 04.
import type { FeaturedEvent, FeedItem, FeedKindFilter, OpenCallSummary } from '@/types/feed';

export const HOME_MEMBER = { firstName: 'Yassine', unreadNotifications: 3 };

export const FEED_KIND_OPTIONS: readonly { value: FeedKindFilter; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'workshop', label: 'Workshops' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'training', label: 'Trainings' },
  { value: 'gathering', label: 'Gatherings' },
  { value: 'achievement', label: 'Achievements' },
];

export const FEATURED_EVENT: FeaturedEvent = {
  hostId: 'sb',
  kind: 'hackathon',
  kindLabel: 'Hackathon · 24h',
  title: 'IEEE INSAT Hackathon',
  meta: 'Sat 19 – Sun 20 Dec · INSAT main hall',
  spotsTaken: 74,
  spots: 120,
  closes: 'Closes 14 Dec',
};

export const OPEN_CALL: OpenCallSummary = {
  hostId: 'sb',
  title: 'Hackathon organizing team: 6 positions',
  meta: '18 seats · apply by 8 Dec',
};

export const FEED: readonly FeedItem[] = [
  { id: 'assembly', hostId: 'sb', kind: 'gathering', startsAt: '2026-12-03', title: 'General assembly & mid-year review', time: '17:00–19:00', location: 'Amphi A', seatsLeft: 64 },
  { id: 'docker', hostId: 'cs', kind: 'workshop', startsAt: '2026-12-05', title: 'Docker & containers from zero', time: '09:00–12:00', location: 'Lab Info 3', seatsLeft: 12 },
  { id: 'robot', hostId: 'ras', kind: 'workshop', startsAt: '2026-12-06', title: 'Build a line-follower robot', time: '10:00–16:00', location: 'Robotics room', seatsLeft: 4 },
  { id: 'ras-win', hostId: 'ras', kind: 'achievement', title: 'RAS team takes 1st place at [Competition name]', meta: 'Posted 2 days ago' },
  { id: 'wie-talk', hostId: 'wie', kind: 'gathering', startsAt: '2026-12-09', title: 'Women in Tech: talk & networking', time: '17:00–19:00', location: 'Amphi B', seatsLeft: 38, isRegistered: true },
  { id: 'solar', hostId: 'pes', kind: 'training', startsAt: '2026-12-10', title: 'Solar inverter design basics', time: '14:00–17:00', location: 'Power lab', seatsLeft: 9 },
  { id: 'cubesat', hostId: 'aess', kind: 'workshop', startsAt: '2026-12-11', title: 'CubeSat 101: inside a nanosatellite', time: '14:00–17:00', location: 'Amphi C', seatsLeft: 20 },
  { id: 'biomed', hostId: 'embs', kind: 'workshop', startsAt: '2026-12-12', title: 'Biomedical signals with Python', time: '09:00–12:00', location: 'Lab Info 1', seatsLeft: 0 },
  { id: 'cv', hostId: 'sb', kind: 'training', startsAt: '2026-12-15', title: 'Soft skills: CV & interview prep', time: '14:00–16:00', location: 'Amphi B', seatsLeft: 31 },
  { id: 'plc', hostId: 'ias', kind: 'training', startsAt: '2026-12-16', title: 'PLC programming, hands-on', time: '14:00–17:00', location: 'Automation lab', seatsLeft: 15 },
  { id: 'field-day', hostId: 'sight', kind: 'gathering', startsAt: '2026-12-26', title: 'Tech for good: community field day', time: '08:30–15:00', location: 'Off campus', seatsLeft: 25 },
];
