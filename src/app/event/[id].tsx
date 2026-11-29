import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { cn, type BottomSheetRef } from 'heroui-native';
import { Calendar, MapPin } from 'lucide-react-native';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataState } from '@/components/data-state';
import { EventHero } from '@/components/event-hero';
import { FailureBanner } from '@/components/failure-banner';
import { InfoTile } from '@/components/info-tile';
import { RegisterSheet } from '@/components/register-sheet';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SUBUNITS } from '@/data/subunits';
import { useAction } from '@/hooks/useAction';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getDateParts } from '@/lib/date';
import { formatShortDate, getRegistrationInfo } from '@/lib/events';
import { cancelRegistration, fetchEvent, registerForEvent } from '@/lib/events-api';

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
  const load = useCallback(() => fetchEvent(id), [id]);
  const { data: event, hasFailed, reload } = useAsyncData(load);
  const { run, isBusy, failure } = useAction();
  const sheetRef = useRef<BottomSheetRef>(null);
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);

  if (!event) {
    return (
      <Screen>
        <ScreenHeader title={event === null ? 'Event not found' : 'Event'} showBack />
        <DataState isLoading={event === undefined} hasFailed={hasFailed} onRetry={reload} />
      </Screen>
    );
  }

  const host = SUBUNITS[event.hostId];
  const { weekday, dayOfMonth, month } = getDateParts(event.startsAt);
  const registration = getRegistrationInfo(event);
  const coHosts = event.coHostIds.map((coHost) => SUBUNITS[coHost].name).join(', ');
  const endNote =
    event.endsOn === event.startsAt ? '' : ` · ends ${formatShortDate(event.endsOn)}`;

  return (
    <View className="flex-1 bg-surface">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView>
        {/* Keeps the area above the hero in its colour when the list bounces. */}
        <View className={cn('absolute -top-96 start-0 end-0 h-96', host.solidBg)} />
        <EventHero
          hostId={event.hostId}
          hostLabel={host.name}
          kind={event.kind}
          title={event.title}
          organizer={coHosts ? `${host.name} with ${coHosts}` : undefined}
          topInset={Math.max(MIN_TOP_INSET, insets.top)}
        />
        <View className="gap-4.5 p-gutter">
          <View className="flex-row gap-2.5">
            <InfoTile
              icon={Calendar}
              title={`${weekday} ${dayOfMonth} ${month}`}
              detail={`${event.time.replace('–', ' – ')}${endNote}`}
            />
            <InfoTile icon={MapPin} title={event.location} />
          </View>
          {event.description ? (
            <Section title="About">
              <AppText className="text-ink-secondary">{event.description}</AppText>
            </Section>
          ) : null}
          {event.whatToBring ? (
            <Section title="What to bring">
              <AppText className="text-ink-secondary">{event.whatToBring}</AppText>
            </Section>
          ) : null}
          {event.trainers ? (
            <Section title="Trainers">
              <AppText className="text-ink-secondary">{event.trainers}</AppText>
            </Section>
          ) : null}
          <FailureBanner message={failure} />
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
          <AppText variant="small">{registration.caption}</AppText>
        </View>
        <AppButton
          label={registration.actionLabel}
          variant={registration.action === 'cancel' ? 'destructive' : 'primary'}
          size="md"
          className="px-6.5"
          isDisabled={isBusy || registration.action === null}
          onPress={() =>
            registration.action === 'cancel'
              ? setIsConfirmingCancel(true)
              : sheetRef.current?.present()
          }
        />
      </View>
      <RegisterSheet
        ref={sheetRef}
        event={event}
        isBusy={isBusy}
        failure={failure}
        onConfirm={async () => {
          if (await run(() => registerForEvent(event.id))) {
            sheetRef.current?.dismiss();
            reload();
          }
        }}
      />
      <ConfirmDialog
        isOpen={isConfirmingCancel}
        title="Cancel your registration?"
        message="Your seat goes to the next person. Registering again puts you at the back of the line."
        confirmLabel="Cancel registration"
        dismissLabel="Keep my seat"
        onCancel={() => setIsConfirmingCancel(false)}
        onConfirm={async () => {
          setIsConfirmingCancel(false);
          if (await run(() => cancelRegistration(event.id))) reload();
        }}
      />
    </View>
  );
}
