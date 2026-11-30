import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { InfoBanner } from '@/components/info-banner';
import { StatusPill } from '@/components/status-pill';
import { SubunitTag } from '@/components/subunit-tag';
import { TicketQr } from '@/components/ticket-qr';
import { formatShortDate, getTicketStatus } from '@/lib/events';
import type { EventItem, Registration } from '@/types/event';

const PERFORATION_WIDTH = 2;

const NOTICES = {
  waitlisted: 'You’re on the waitlist. Your QR code appears when a seat is yours.',
  cancelled: 'This event was cancelled.',
};

type TicketCardProps = {
  event: EventItem;
  registration: Registration;
};

/** The white ticket of screen 07: what and where, a perforation, then the code to scan. */
export function TicketCard({ event, registration }: TicketCardProps) {
  const status = getTicketStatus(event);
  const perforation = useCSSVariable('--color-border-input') as string;
  const facts = [
    { label: 'Date', value: formatShortDate(event.startsAt) },
    { label: 'Time', value: event.time.slice(0, 5) },
    { label: 'Room', value: event.location },
  ];

  return (
    <View className="rounded-ticket bg-surface py-4.5">
      <View className="gap-3 px-4.5">
        <View className="flex-row items-center justify-between gap-2">
          <SubunitTag subunitId={event.hostId} kind={event.kind} />
          <StatusPill status={status} />
        </View>
        <AppText variant="titleXs" accessibilityRole="header">
          {event.title}
        </AppText>
        <View className="flex-row gap-2.5">
          {facts.map((fact) => (
            <View key={fact.label} accessible className="flex-1 gap-1">
              <AppText variant="overline">{fact.label}</AppText>
              <AppText variant="row">{fact.value}</AppText>
            </View>
          ))}
        </View>
      </View>

      <View className="my-4 flex-row items-center">
        <View className="-ms-2.5 size-5 rounded-full bg-navy-900" />
        {/* A one-sided dashed border draws solid on phones, so the line is drawn. */}
        <View className="mx-2 flex-1">
          <Svg width="100%" height={PERFORATION_WIDTH}>
            <Line
              x1="0"
              x2="100%"
              y1={PERFORATION_WIDTH / 2}
              y2={PERFORATION_WIDTH / 2}
              stroke={perforation}
              strokeWidth={PERFORATION_WIDTH}
              strokeDasharray="6 5"
            />
          </Svg>
        </View>
        <View className="-me-2.5 size-5 rounded-full bg-navy-900" />
      </View>

      <View className="items-center gap-2.5 px-4.5">
        {status === 'confirmed' ? (
          <>
            <TicketQr code={registration.ticketCode} />
            <AppText variant="code" selectable>
              {registration.ticketCode}
            </AppText>
            <AppText variant="meta" className="text-center">
              Scan when you arrive and when you leave.
            </AppText>
          </>
        ) : (
          <InfoBanner tone="warning" message={NOTICES[status]} />
        )}
      </View>
    </View>
  );
}
