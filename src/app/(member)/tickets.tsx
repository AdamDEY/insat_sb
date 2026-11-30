import { router } from 'expo-router';
import { PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { InfoBanner } from '@/components/info-banner';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { StatusPill } from '@/components/status-pill';
import { SubunitTag } from '@/components/subunit-tag';
import { useTickets } from '@/hooks/useTickets';
import { formatShortDate, getTicketStatus } from '@/lib/events';

/** The member's tickets. They stay available without a connection. */
export default function TicketsScreen() {
  const { data: tickets, isError, refetch } = useTickets();

  return (
    <Screen>
      <ScreenHeader title="Tickets" />
      {tickets ? (
        isError ? (
          <InfoBanner message="Showing your saved tickets. They update when you’re back online." />
        ) : null
      ) : (
        <DataState isLoading hasFailed={isError} onRetry={() => void refetch()} />
      )}
      {tickets?.length === 0 ? (
        <AppText>No tickets yet. Register for an event from Home.</AppText>
      ) : null}
      <View className="gap-3">
        {tickets?.map((event) => (
          <PressableFeedback
            key={event.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/ticket/[id]', params: { id: event.id } })}
            className="gap-1.5 rounded-card border border-border bg-surface p-3.5">
            <View className="flex-row items-center justify-between gap-2">
              <SubunitTag subunitId={event.hostId} kind={event.kind} />
              <StatusPill status={getTicketStatus(event)} />
            </View>
            <AppText variant="cardTitle">{event.title}</AppText>
            <AppText variant="meta">
              {formatShortDate(event.startsAt)} · {event.time} · {event.location}
            </AppText>
            <AppText variant="code">{event.registration?.ticketCode}</AppText>
          </PressableFeedback>
        ))}
      </View>
    </Screen>
  );
}
