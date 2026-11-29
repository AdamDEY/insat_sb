import { router } from 'expo-router';
import { Award, Plus, ScanLine, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';

import { AdminManagedLists } from '@/components/admin-managed-lists';
import { AdminTabScreen } from '@/components/admin-tab-screen';
import { DataState } from '@/components/data-state';
import { QuickAction } from '@/components/quick-action';
import { StatTile } from '@/components/stat-tile';
import { ADMIN_POSITION_LONG } from '@/data/team';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useManagedItems } from '@/hooks/useManagedItems';
import { useProfile } from '@/hooks/useProfile';
import { isCallOpen } from '@/lib/calls';
import { isUpcoming } from '@/lib/events';

/** Screen 14 of the design. Scanning isn't built yet. */
export default function AdminDashboardScreen() {
  const { hostId, hostLabel } = useAdminHost();
  const profileState = useProfile();
  const greeting = profileState.status === 'ready' ? `Hi ${profileState.profile.firstName}` : 'Hi';
  const { data, hasFailed, reload } = useManagedItems();
  const upcoming = data?.events.filter((event) => isUpcoming(event)) ?? [];
  const openCalls = data?.calls.filter((call) => isCallOpen(call)) ?? [];
  const registrations = upcoming.reduce((total, event) => total + event.confirmedCount, 0);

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
            <QuickAction label="Scan" icon={ScanLine} />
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
