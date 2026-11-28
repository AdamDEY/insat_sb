// Mock content copied from the design canvas, screen 14. Replace when there is a backend.
import type { AdminEventRow, AdminProfile, AdminStat, AdminTask, PointsEntry } from '@/types/admin';

export const ADMIN_PROFILE: AdminProfile = {
  firstName: 'Ines',
  role: 'General secretary · admin access tied to your email',
  hostId: 'cs',
  hostLabel: 'CS Chapter',
};

export const ADMIN_STATS: readonly AdminStat[] = [
  { id: 'registrations', label: 'Registrations this month', value: '84' },
  { id: 'attendance', label: 'Average attendance', value: '87%' },
];

export const POINTS_TASK: AdminTask = {
  count: 2,
  title: 'Contribution points to add',
  detail: 'Docker workshop finished: organizing team not credited yet',
  actionLabel: 'Add',
};

export const APPLICATIONS_TASK: AdminTask = {
  count: 34,
  title: 'Applications to review',
  detail: 'Hackathon organizing team · closes 8 Dec',
  actionLabel: 'Review',
};

export const ADMIN_EVENTS: readonly AdminEventRow[] = [
  { id: 'docker', date: '2026-12-05', title: 'Docker & containers from zero', detail: '18 / 30 registered · 3 on waitlist', status: 'published' },
  { id: 'ml', date: '2027-01-09', title: 'Intro to machine learning', detail: 'Not visible to members yet', status: 'draft' },
  { id: 'git', date: '2026-11-21', title: 'Git & GitHub essentials', detail: '26 attended of 28 · report ready', status: 'closed' },
];

export const LATEST_POINTS: readonly PointsEntry[] = [
  { id: 'trainer', label: 'Mariem K. · Trainer, Git workshop', points: 20 },
  { id: 'cleaning', label: '3 members · Cleaning after Git workshop', points: 5, isEach: true },
];
