import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ScanLine } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { AttendanceSummary } from '@/components/attendance-summary';
import { AttendeeList } from '@/components/attendee-list';
import { DataState } from '@/components/data-state';
import { IconButton } from '@/components/icon-button';
import { InfoBanner } from '@/components/info-banner';
import { StatusPill } from '@/components/status-pill';
import { SubunitTag } from '@/components/subunit-tag';
import { UnderlineTabs } from '@/components/underline-tabs';
import { useAttendance } from '@/hooks/useAttendance';
import { useEvent } from '@/hooks/useEvent';
import { useNow } from '@/hooks/useNow';
import { countAttendance, getPresence } from '@/lib/attendance';
import { formatShortDate, isScanOpen } from '@/lib/events';
import type { Attendee } from '@/types/attendance';

// The design reserves 56 above and 28 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 28;

type Filter = 'all' | 'inRoom' | 'left' | 'notArrived';

const MATCHES: Record<Filter, (person: Attendee) => boolean> = {
  all: () => true,
  inRoom: (person) => getPresence(person) === 'inRoom',
  left: (person) => Boolean(person.checkedOut),
  notArrived: (person) => getPresence(person) === 'notArrived',
};

/** Screen 20 of the design. It updates as tickets are scanned on any phone. */
export default function AttendanceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { data: event, isError, refetch } = useEvent(id);
  const attendance = useAttendance(id);
  const [filter, setFilter] = useState<Filter>('all');
  const attendees = attendance.data;
  const counts = countAttendance(attendees ?? []);
  const shown = (attendees ?? []).filter(MATCHES[filter]);
  const isLive = event ? isScanOpen(event, now) : false;
  const clock = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP) }}>
      <ScrollView contentContainerClassName="gap-4 pb-6">
        <View className="gap-2.5 px-gutter">
          <View className="flex-row items-center gap-3">
            <IconButton
              icon={ChevronLeft}
              accessibilityLabel="Back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}
            />
            <View className="flex-1">
              {event ? <SubunitTag subunitId={event.hostId} kind="Organizer view" /> : null}
            </View>
            {isLive ? <StatusPill status="live" /> : null}
          </View>
          {event ? (
            <View className="gap-0.5">
              <AppText variant="titleS" accessibilityRole="header">
                {event.title}
              </AppText>
              <AppText variant="meta">
                {formatShortDate(event.startsAt)} · {event.time}
                {isLive ? ` · now ${clock}` : ''}
              </AppText>
            </View>
          ) : null}
        </View>

        <View className="gap-4 px-gutter">
          <DataState
            isLoading={event === undefined || attendees === undefined}
            hasFailed={isError || attendance.isError}
            onRetry={() => {
              void refetch();
              void attendance.refetch();
            }}
          />
          {event === null ? (
            <InfoBanner tone="warning" message="This event no longer exists." />
          ) : null}
          {attendees ? <AttendanceSummary {...counts} /> : null}
        </View>

        {attendees ? (
          <>
            <UnderlineTabs
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: `All ${counts.registered}` },
                { value: 'inRoom', label: 'In room' },
                { value: 'left', label: 'Left' },
                { value: 'notArrived', label: 'Not arrived' },
              ]}
            />
            <View className="px-gutter">
              {shown.length ? (
                <AttendeeList attendees={shown} />
              ) : (
                <AppText variant="meta">
                  {attendees.length ? 'Nobody here yet.' : 'Nobody has a seat yet.'}
                </AppText>
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
      {event?.status === 'published' ? (
        <View
          className="border-t border-border bg-surface px-gutter pt-3.5"
          style={{ paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom) }}>
          <AppButton
            label="Open scanner"
            icon={ScanLine}
            size="md"
            onPress={() => router.push({ pathname: '/admin/scanner/[id]', params: { id } })}
          />
        </View>
      ) : null}
    </View>
  );
}
