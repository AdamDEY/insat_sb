import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AchievementCard } from '@/components/achievement-card';
import { AppText } from '@/components/app-text';
import { EventCard } from '@/components/event-card';
import { FeaturedEventCard } from '@/components/featured-event-card';
import { NotificationButton } from '@/components/notification-button';
import { OpenCallCard } from '@/components/open-call-card';
import { SearchBar } from '@/components/search-bar';
import { SubunitFilter } from '@/components/subunit-filter';
import { UnderlineTabs } from '@/components/underline-tabs';
import { FEATURED_EVENT, FEED, FEED_KIND_OPTIONS, HOME_MEMBER, OPEN_CALL } from '@/data/home-feed';
import { SUBUNITS } from '@/data/subunits';
import { formatLongDate } from '@/lib/date';
import { matchesFeed } from '@/lib/feed';
import type { FeedFilters } from '@/types/feed';

// The design reserves 56 above the header on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;

/** Screen 04 of the design. Other cards get a destination when their screens exist. */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [filters, setFilters] = useState<FeedFilters>({ subunit: 'all', kind: 'all', query: '' });
  const setFilter = <K extends keyof FeedFilters>(key: K, value: FeedFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const items = FEED.filter((item) => matchesFeed(item, filters));
  const showFeatured = matchesFeed(FEATURED_EVENT, filters);
  const showCall = matchesFeed(OPEN_CALL, filters);
  const listTitle =
    filters.subunit === 'all'
      ? 'Coming up across the branch'
      : `Coming up in ${SUBUNITS[filters.subunit].name}`;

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
              Hi {HOME_MEMBER.firstName}
            </AppText>
          </View>
          <NotificationButton unreadCount={HOME_MEMBER.unreadNotifications} />
        </View>

        <View className="mt-4 px-gutter">
          <SearchBar
            value={filters.query}
            onChange={(query) => setFilter('query', query)}
            placeholder="Search workshops, hackathons, speakers"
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
          {showFeatured ? (
            <View className="mt-4.5">
              <FeaturedEventCard event={FEATURED_EVENT} />
            </View>
          ) : null}
          {showCall ? (
            <View className="mt-3">
              <OpenCallCard call={OPEN_CALL} />
            </View>
          ) : null}

          <View className="mt-5.5 flex-row items-baseline justify-between gap-3">
            <AppText variant="section" accessibilityRole="header" className="flex-1">
              {listTitle}
            </AppText>
            <AppText variant="label" accessibilityLiveRegion="polite" className="font-normal text-muted">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </AppText>
          </View>

          <View className="mt-3 gap-3">
            {items.map((item) =>
              item.kind === 'achievement' ? (
                <AchievementCard key={item.id} achievement={item} />
              ) : (
                <EventCard
                  key={item.id}
                  event={item}
                  onPress={() =>
                    router.push({ pathname: '/event/[id]', params: { id: item.id } })
                  }
                />
              ),
            )}
            {items.length === 0 && !showFeatured ? (
              <View className="rounded-card border border-dashed border-border-input px-5 py-7">
                <AppText className="text-center">
                  Nothing here yet for this filter.{'\n'}Follow the subunit to be notified first.
                </AppText>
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
