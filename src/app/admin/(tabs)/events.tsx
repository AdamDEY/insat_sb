import { View } from 'react-native';

import { AdminManagedLists } from '@/components/admin-managed-lists';
import { AdminTabScreen } from '@/components/admin-tab-screen';
import { DataState } from '@/components/data-state';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useManagedItems } from '@/hooks/useManagedItems';

/** Everything this admin has published or drafted. */
export default function AdminEventsScreen() {
  const { hostId, hostLabel, isBoard } = useAdminHost();
  const { data, hasFailed, reload } = useManagedItems();

  return (
    <AdminTabScreen
      header={{
        hostId,
        hostLabel,
        title: 'Events',
        titleVariant: 'titleS',
        subtitle: isBoard ? 'Every subunit’s events and open calls' : 'Your events and open calls',
      }}>
      <View className="gap-4 px-gutter pb-6 pt-4">
        <DataState isLoading={!data} hasFailed={hasFailed} onRetry={reload} />
        {data ? <AdminManagedLists {...data} /> : null}
      </View>
    </AdminTabScreen>
  );
}
