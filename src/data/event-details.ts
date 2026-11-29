// Sample content from the design canvas, screen 05. The canvas only details the
// Docker workshop; trainer names are placeholders there too.
import type { EventDetails } from '@/types/event';

export const EVENT_DETAILS: Record<string, EventDetails> = {
  docker: {
    hostLabel: 'CS chapter',
    organizer: 'IEEE INSAT Computer Society',
    locationHint: 'Block B, 1st floor',
    scoreNote: {
      title: 'Counts toward your activity score',
      body: 'Scan your ticket on the way in and out. Stay for at least 80% of the session to earn +10 points and the certificate.',
    },
    about:
      'A hands-on morning on containers: what they are, why every team uses them, and how to package your own project so it runs the same on any machine.',
    outcomes: [
      'Write a Dockerfile for a small web app',
      'Run multi-service apps with Compose',
      'Push an image to a registry',
    ],
    bring: 'Bring a laptop with Docker Desktop installed.',
    trainers: [
      { id: 'a', initials: '[A]', name: '[Trainer name]', role: 'DevOps engineer · CS alumni' },
      { id: 'b', initials: '[B]', name: '[Trainer name]', role: 'CS chapter technical lead' },
    ],
    price: 'Free',
    seats: 30,
    closes: '4 Dec',
  },
};
