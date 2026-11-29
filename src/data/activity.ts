// Sample content from the design canvas, screen 09.
import type { ActivityEntry, ActivityStat, ActivitySummary, SubunitPoints } from '@/types/activity';

export const ACTIVITY_SUMMARY: ActivitySummary = {
  season: 'Sep 2026 – Jun 2027',
  score: 186,
  scoreThisMonth: 35,
  rank: 14,
  rankedMembers: 212,
};

export const ACTIVITY_STATS: readonly ActivityStat[] = [
  { label: 'Events', value: '14' },
  { label: 'In the room', value: '31 h' },
  { label: 'Show-up rate', value: '93%' },
  { label: 'Subunits', value: '5' },
];

/** Highest first. */
export const SUBUNIT_POINTS: readonly SubunitPoints[] = [
  { subunitId: 'cs', points: 62 },
  { subunitId: 'sb', points: 50 },
  { subunitId: 'ras', points: 35 },
  { subunitId: 'wie', points: 25 },
  { subunitId: 'aess', points: 14 },
];

export const ACTIVITY_HISTORY: readonly ActivityEntry[] = [
  { id: 'wie-organizer', points: 15, title: 'Organizing team · Women in Tech talk', detail: 'Contribution · added by WIE secretary' },
  { id: 'cleaning', points: 5, title: 'Setup & cleaning · branch local', detail: 'Contribution · added by SB secretary' },
  { id: 'robot', points: 10, title: 'Line-follower robot bootcamp', detail: 'RAS · in 10:02 · out 15:58 · 98%' },
  { id: 'git', points: 0, title: 'Git & GitHub essentials', detail: 'CS · in 14:10 · out 15:05 · 52%, below the 80% bar', isShortfall: true },
  { id: 'pcb', points: -5, title: 'No-show · PCB design basics', detail: 'PES×PELS · not cancelled 24 h ahead' },
];
