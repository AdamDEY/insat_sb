import { router } from 'expo-router';
import { PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { StatusPill } from '@/components/status-pill';
import { SubunitTag } from '@/components/subunit-tag';
import { useEvents } from '@/hooks/useEvents';
import { formatShortDate } from '@/lib/events';

/** The member's registrations with their ticket codes. The QR code comes with scanning. */
export default function TicketsScreen() {
  const { data, isError, refetch } = useEvents();
  const tickets = data?.filter((event) => event.registration);

  return (
    <Screen>
      <ScreenHeader title="Tickets" />
      <DataState isLoading={!tickets} hasFailed={isError} onRetry={() => void refetch()} />
      {tickets?.length === 0 ? (
        <AppText>No tickets yet. Register for an event from Home.</AppText>
      ) : null}
      <View className="gap-3">
        {tickets?.map((event) => (
          <PressableFeedback
            key={event.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
            className="gap-1.5 rounded-card border border-border bg-surface p-3.5">
            <View className="flex-row items-center justify-between gap-2">
              <SubunitTag subunitId={event.hostId} kind={event.kind} />
              <StatusPill
                status={
                  event.status === 'cancelled'
                    ? 'cancelled'
                    : event.isWaitlisted
                      ? 'waitlisted'
                      : 'confirmed'
                }
              />
            </View>
            <AppText variant="cardTitle">{event.title}</AppText>
            <AppText variant="meta">
              {formatShortDate(event.startsAt)} · {event.time} · {event.location}
            </AppText>
            <AppText variant="label" className="font-mono text-ink">
              {event.registration?.ticketCode}
            </AppText>
          </PressableFeedback>
        ))}
      </View>
    </Screen>
  );
}
