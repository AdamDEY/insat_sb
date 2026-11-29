import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { cn } from 'heroui-native';
import { Calendar, MapPin } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { CheckList } from '@/components/check-list';
import { EventHero } from '@/components/event-hero';
import { InfoTile } from '@/components/info-tile';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { ScoreNote } from '@/components/score-note';
import { TrainerList } from '@/components/trainer-list';
import { EVENT_DETAILS } from '@/data/event-details';
import { FEED } from '@/data/home-feed';
import { SUBUNITS } from '@/data/subunits';
import { getDateParts } from '@/lib/date';
import { getRegistrationInfo } from '@/lib/events';

// The design reserves 52 above the buttons on the coloured hero and 30 below the bar.
const MIN_TOP_INSET = 52;
const MIN_BOTTOM_INSET = 30;

type SectionProps = { title: string; children: ReactNode };

function Section({ title, children }: SectionProps) {
  return (
    <View className="gap-2">
      <AppText variant="section" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** Screen 05 of the design. */
export default function EventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const event = FEED.find((item) => item.id === id);

  if (!event || event.kind === 'achievement') {
    return (
      <Screen>
        <ScreenHeader title="Event not found" showBack />
      </Screen>
    );
  }

  const details = EVENT_DETAILS[event.id] ?? {};
  const host = SUBUNITS[event.hostId];
  const { weekday, dayOfMonth, month } = getDateParts(event.startsAt);
  const registration = getRegistrationInfo(event, details);

  return (
    <View className="flex-1 bg-surface">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView>
        {/* Keeps the area above the hero in its colour when the list bounces. */}
        <View className={cn('absolute -top-96 start-0 end-0 h-96', host.solidBg)} />
        <EventHero
          hostId={event.hostId}
          hostLabel={details.hostLabel ?? host.name}
          kind={event.kind}
          title={event.title}
          organizer={details.organizer}
          topInset={Math.max(MIN_TOP_INSET, insets.top)}
        />
        <View className="gap-4.5 p-gutter">
          <View className="flex-row gap-2.5">
            <InfoTile
              icon={Calendar}
              title={`${weekday} ${dayOfMonth} ${month}`}
              detail={event.time.replace('–', ' – ')}
            />
            <InfoTile icon={MapPin} title={event.location} detail={details.locationHint} />
          </View>
          {details.scoreNote ? <ScoreNote {...details.scoreNote} /> : null}
          {details.about ? (
            <Section title="About">
              <AppText className="text-ink-secondary">{details.about}</AppText>
            </Section>
          ) : null}
          {details.outcomes ? (
            <Section title="You will">
              <CheckList items={details.outcomes} />
              {details.bring ? (
                <AppText variant="label" className="mt-0.5 text-warning">
                  {details.bring}
                </AppText>
              ) : null}
            </Section>
          ) : null}
          {details.trainers ? (
            <Section title="Trainers">
              <TrainerList trainers={details.trainers} hostId={event.hostId} />
            </Section>
          ) : null}
        </View>
      </ScrollView>
      <View
        pointerEvents="none"
        className={cn('absolute start-0 end-0 top-0', host.solidBg)}
        style={{ height: insets.top }}
      />
      <View
        className="flex-row items-center gap-3.5 border-t border-border bg-surface px-gutter pt-3.5"
        style={{ paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom) }}>
        <View className="flex-1 gap-0.5">
          <AppText variant="cardTitle" className="font-bold">
            {registration.headline}
          </AppText>
          {registration.caption ? (
            <AppText variant="small">{registration.caption}</AppText>
          ) : null}
        </View>
        {/* Opens registration (screen 06) once it exists. */}
        <AppButton
          label={registration.actionLabel}
          size="md"
          className="px-6.5"
          isDisabled={event.isRegistered}
        />
      </View>
    </View>
  );
}
