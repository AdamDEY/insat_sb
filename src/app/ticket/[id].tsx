import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { IconButton } from '@/components/icon-button';
import { TicketCard } from '@/components/ticket-card';
import { useTickets } from '@/hooks/useTickets';

// The design reserves 56 above and about 30 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 28;

/** Screen 07 of the design. Attendance appears here once scanning records it. */
export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { data, isError, refetch } = useTickets();
  const event = data?.find((item) => item.id === id);

  return (
    <View className="flex-1 bg-navy-900">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP),
          paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom),
        }}>
        <View className="gap-4 px-gutter">
          <View className="flex-row items-center gap-3">
            <IconButton
              icon={ChevronLeft}
              tone="dark"
              accessibilityLabel="Back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/tickets'))}
            />
            <AppText variant="titleXs" className="flex-1 text-on-navy">
              Your ticket
            </AppText>
          </View>

          {event?.registration ? (
            <>
              <TicketCard event={event} registration={event.registration} />
              <AppButton
                label="Event details"
                variant="outlineOnDark"
                size="md"
                onPress={() =>
                  router.push({ pathname: '/event/[id]', params: { id: event.id } })
                }
              />
            </>
          ) : data ? (
            <AppText className="text-on-navy-body">You don’t have a ticket for this event.</AppText>
          ) : (
            <View className="rounded-card bg-surface p-3.5">
              <DataState isLoading hasFailed={isError} onRetry={() => void refetch()} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
