import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { EventCard } from '@/components/event-card';
import { FeaturedEventCard } from '@/components/featured-event-card';
import { NotificationButton } from '@/components/notification-button';
import { OpenCallCard } from '@/components/open-call-card';
import { SearchBar } from '@/components/search-bar';
import { SubunitFilter } from '@/components/subunit-filter';
import { UnderlineTabs } from '@/components/underline-tabs';
import { FEED_KIND_OPTIONS } from '@/data/home-feed';
import { SUBUNITS } from '@/data/subunits';
import { useCalls } from '@/hooks/useCalls';
import { useEvents } from '@/hooks/useEvents';
import { useNotifications } from '@/hooks/useNotifications';
import { useNow } from '@/hooks/useNow';
import { useProfile } from '@/hooks/useProfile';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import { formatLongDate } from '@/lib/date';
import { isUpcoming, toFeaturedEvent } from '@/lib/events';
import { matchesFeed } from '@/lib/feed';
import type { FeedFilters } from '@/types/feed';

// The design reserves 56 above the header on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;

/** Screen 04 of the design. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const profileState = useProfile();
  const [filters, setFilters] = useState<FeedFilters>({ subunit: 'all', kind: 'all', query: '' });
  const setFilter = <K extends keyof FeedFilters>(key: K, value: FeedFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const events = useEvents();
  const openCalls = useCalls();
  const notifications = useNotifications();
  const unreadCount = notifications.data?.filter((item) => !item.isRead).length ?? 0;
  const isLoaded = events.data !== undefined && openCalls.data !== undefined;

  const now = useNow();

  const matching =
    events.data?.filter((event) => isUpcoming(event, now) && matchesFeed(event, filters)) ?? [];
  // The next hackathon is promoted above the list.
  const featured = matching.find((event) => event.kind === 'hackathon');
  const items = matching.filter((event) => event !== featured);
  const calls =
    openCalls.data?.filter((call) => isCallOpen(call) && matchesFeed(call, filters)) ?? [];
  const listTitle =
    filters.subunit === 'all'
      ? 'Coming up across the branch'
      : `Coming up in ${SUBUNITS[filters.subunit].name}`;
  const openEvent = (id: string) => router.push({ pathname: '/event/[id]', params: { id } });

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP) }}>
        <View className="flex-row items-center justify-between gap-3 px-gutter">
          <View className="flex-1 gap-0.5">
            <AppText variant="label" className="font-normal text-muted">
              {formatLongDate(new Date())}
            </AppText>
            <AppText variant="titleM" accessibilityRole="header">
              {profileState.status === 'ready' ? `Hi ${profileState.profile.firstName}` : 'Hi'}
            </AppText>
          </View>
          <NotificationButton
            unreadCount={unreadCount}
            onPress={() => router.push('/notifications')}
          />
        </View>

        <View className="mt-4 px-gutter">
          <SearchBar
            value={filters.query}
            onChange={(query) => setFilter('query', query)}
            placeholder="Search events and open calls"
            accessibilityLabel="Search events"
          />
        </View>

        <View className="mt-3">
          <SubunitFilter
            value={filters.subunit}
            onChange={(subunit) => setFilter('subunit', subunit)}
          />
        </View>
        <View className="mt-1.5">
          <UnderlineTabs
            options={FEED_KIND_OPTIONS}
            value={filters.kind}
            onChange={(kind) => setFilter('kind', kind)}
          />
        </View>

        <View className="px-gutter pb-6">
          <View className="mt-4.5 gap-3">
            <DataState
              isLoading={!isLoaded}
              hasFailed={events.isError || openCalls.isError}
              onRetry={() => {
                void events.refetch();
                void openCalls.refetch();
              }}
            />
            {featured ? (
              <FeaturedEventCard
                event={toFeaturedEvent(featured)}
                onPress={() => openEvent(featured.id)}
              />
            ) : null}
            {calls.map((call) => (
              <OpenCallCard
                key={call.id}
                call={{ hostId: call.hostId, title: call.title, meta: getCallMeta(call) }}
                onPress={() => router.push({ pathname: '/call/[id]', params: { id: call.id } })}
              />
            ))}
          </View>

          <View className="mt-5.5 flex-row items-baseline justify-between gap-3">
            <AppText variant="section" accessibilityRole="header" className="flex-1">
              {listTitle}
            </AppText>
            <AppText variant="label" accessibilityLiveRegion="polite" className="font-normal text-muted">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </AppText>
          </View>

          <View className="mt-3 gap-3">
            {items.map((event) => (
              <EventCard key={event.id} event={event} onPress={() => openEvent(event.id)} />
            ))}
            {isLoaded && items.length === 0 && !featured ? (
              <View className="rounded-card border border-dashed border-border-input px-5 py-7">
                <AppText className="text-center">Nothing here yet for this filter.</AppText>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
      {/* Keeps scrolled content out from under the status bar. */}
      <View
        pointerEvents="none"
        className="absolute start-0 end-0 top-0 bg-background"
        style={{ height: insets.top }}
      />
    </View>
  );
}
