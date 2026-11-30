import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { FormField } from '@/components/form-field';
import { IconButton } from '@/components/icon-button';
import { InfoBanner } from '@/components/info-banner';
import { ScanModeSwitch } from '@/components/scan-mode-switch';
import { ScanResultCard } from '@/components/scan-result-card';
import { ScanViewfinder } from '@/components/scan-viewfinder';
import { SUBUNITS } from '@/data/subunits';
import { useAttendance } from '@/hooks/useAttendance';
import { useEvent } from '@/hooks/useEvent';
import { useNow } from '@/hooks/useNow';
import { useTicketScan } from '@/hooks/useTicketScan';
import { countAttendance } from '@/lib/attendance';
import { getScanClosedMessage, isScanOpen } from '@/lib/events';
import type { ScanDirection } from '@/types/attendance';

// The design reserves 56 above and 28 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 28;

/** Screen 19 of the design: reads tickets at the door. Needs a connection. */
export default function ScannerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const now = useNow();
  const { data: event, isError, refetch } = useEvent(id);
  const { data: attendees } = useAttendance(id);
  const { result, isChecking, submit, submitSeen, clear } = useTicketScan(id);
  const [direction, setDirection] = useState<ScanDirection>('in');
  const [isTyping, setIsTyping] = useState(false);
  const [code, setCode] = useState('');
  const canScan = event ? isScanOpen(event, now) : false;
  const counts = attendees ? countAttendance(attendees) : undefined;

  const changeDirection = (next: ScanDirection) => {
    setDirection(next);
    clear();
  };

  const checkTyped = () => {
    if (!code.trim()) return;

    // Kept after a failure, so it can be sent again without retyping.
    void submit(code.trim(), direction).then((wasAnswered) => {
      if (wasAnswered) setCode('');
    });
  };

  return (
    <View className="flex-1 bg-scan-bg">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow gap-4 px-gutter"
        contentContainerStyle={{
          paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP),
          paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom),
        }}>
        <View className="flex-row items-center gap-3">
          <IconButton
            icon={ChevronLeft}
            tone="dark"
            className="bg-scan-surface"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}
          />
          {event ? (
            <View className="flex-1 gap-px">
              <AppText variant="row" accessibilityRole="header" className="font-bold text-on-navy">
                {event.title}
              </AppText>
              <AppText variant="small" className="text-scan-muted">
                {SUBUNITS[event.hostId].name} · {event.location}
              </AppText>
            </View>
          ) : null}
        </View>

        <DataState
          isLoading={event === undefined}
          hasFailed={isError}
          onRetry={() => void refetch()}
        />
        {event === null ? (
          <InfoBanner tone="warning" message="This event no longer exists." />
        ) : null}
        {event && !canScan ? (
          <InfoBanner tone="warning" message={getScanClosedMessage(event, now)} />
        ) : null}

        {event && canScan ? (
          <>
            <ScanModeSwitch value={direction} onChange={changeDirection} />
            {isTyping ? (
              <View className="gap-3 rounded-card bg-surface p-3.5">
                <FormField
                  label="Ticket code"
                  placeholder="TKT-XXXX-XXXX"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoFocus
                  returnKeyType="done"
                  value={code}
                  onChangeText={setCode}
                  onSubmitEditing={checkTyped}
                />
                <AppButton
                  label={direction === 'in' ? 'Check in' : 'Check out'}
                  size="md"
                  isDisabled={isChecking || !code.trim()}
                  onPress={checkTyped}
                />
              </View>
            ) : (
              <ScanViewfinder
                direction={direction}
                onCode={(seen) => submitSeen(seen, direction)}
              />
            )}
            {isChecking ? (
              <AppText
                variant="meta"
                accessibilityLiveRegion="polite"
                className="text-center text-scan-body">
                Checking the ticket…
              </AppText>
            ) : null}
            {result ? <ScanResultCard message={result} /> : null}
          </>
        ) : null}

        {counts ? (
          <View className="flex-row gap-2">
            {[
              { label: 'Checked in', value: counts.arrived },
              { label: 'Checked out', value: counts.left },
              { label: 'Registered', value: counts.registered },
            ].map((figure) => (
              <View
                key={figure.label}
                accessible
                className="flex-1 items-center gap-px rounded-button bg-scan-surface px-1 py-2.5">
                <AppText variant="titleXs" className="text-on-navy">
                  {figure.value}
                </AppText>
                <AppText variant="nav" className="text-scan-muted">
                  {figure.label}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}

        {event && canScan ? (
          <AppButton
            label={isTyping ? 'Use the camera' : 'Enter code'}
            variant="outlineOnDark"
            size="md"
            className="mt-auto border-scan-border"
            onPress={() => setIsTyping((typing) => !typing)}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}
