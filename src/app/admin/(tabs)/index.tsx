import { router } from 'expo-router';
import { Award, Plus, ScanLine, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AdminManagedLists } from '@/components/admin-managed-lists';
import { AdminTabScreen } from '@/components/admin-tab-screen';
import { AppButton } from '@/components/app-button';
import { DataState } from '@/components/data-state';
import { InfoBanner } from '@/components/info-banner';
import { QuickAction } from '@/components/quick-action';
import { StatTile } from '@/components/stat-tile';
import { ADMIN_POSITION_LONG } from '@/data/team';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useManagedItems } from '@/hooks/useManagedItems';
import { useNow } from '@/hooks/useNow';
import { useProfile } from '@/hooks/useProfile';
import { isCallOpen } from '@/lib/calls';
import { isScanOpen, isUpcoming, SCAN_MARGIN_MINUTES } from '@/lib/events';

/** Screen 14 of the design. */
export default function AdminDashboardScreen() {
  const { hostId, hostLabel } = useAdminHost();
  const profileState = useProfile();
  const greeting = profileState.status === 'ready' ? `Hi ${profileState.profile.firstName}` : 'Hi';
  const { data, hasFailed, reload } = useManagedItems();
  // Opens and closes the scan window while the dashboard stays up.
  const now = useNow();
  const upcoming = data?.events.filter((event) => isUpcoming(event, now)) ?? [];
  const openCalls = data?.calls.filter((call) => isCallOpen(call)) ?? [];
  const registrations = upcoming.reduce((total, event) => total + event.confirmedCount, 0);
  const scannable = data?.events.filter((event) => isScanOpen(event, now)) ?? [];
  // Shown when "Scan" can't tell which event is meant.
  const [isChoosing, setIsChoosing] = useState(false);

  const openScanner = (id: string) =>
    router.push({ pathname: '/admin/scanner/[id]', params: { id } });
  const scan = () => {
    if (scannable.length === 1) openScanner(scannable[0].id);
    else setIsChoosing(true);
  };

  return (
    <AdminTabScreen
      header={{
        hostId,
        hostLabel,
        title: greeting,
        subtitle: ADMIN_POSITION_LONG,
        children: (
          <View className="mt-4 flex-row gap-2">
            <QuickAction
              label="New event"
              icon={Plus}
              isPrimary
              onPress={() => router.push('/admin/create-event')}
            />
            <QuickAction
              label="Add points"
              icon={Award}
              onPress={() => router.push('/admin/add-points')}
            />
            <QuickAction label="Scan" icon={ScanLine} onPress={scan} />
            <QuickAction
              label="Open call"
              icon={UserPlus}
              onPress={() => router.push('/admin/create-call')}
            />
          </View>
        ),
      }}>
      <View className="gap-4 px-gutter pb-6 pt-4">
        <DataState isLoading={!data} hasFailed={hasFailed} onRetry={reload} />
        {data ? (
          <>
            {isChoosing && scannable.length === 0 ? (
              <View accessibilityLiveRegion="polite">
                <InfoBanner
                  message={`Nothing to scan right now. Scanning opens ${SCAN_MARGIN_MINUTES} minutes before an event and closes ${SCAN_MARGIN_MINUTES} minutes after it.`}
                />
              </View>
            ) : null}
            {isChoosing && scannable.length > 1
              ? scannable.map((event) => (
                  <AppButton
                    key={event.id}
                    label={`Scan ${event.title}`}
                    variant="outline"
                    size="md"
                    onPress={() => openScanner(event.id)}
                  />
                ))
              : null}
            <View className="flex-row gap-2.5">
              <StatTile label="Upcoming registrations" value={String(registrations)} />
              <StatTile label="Open calls" value={String(openCalls.length)} />
            </View>
            <AdminManagedLists events={upcoming} calls={openCalls} />
          </>
        ) : null}
      </View>
    </AdminTabScreen>
  );
}
