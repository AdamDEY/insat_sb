import { router } from 'expo-router';
import { Award, Plus, ScanLine, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';

import { AdminEventList } from '@/components/admin-event-list';
import { AdminTabScreen } from '@/components/admin-tab-screen';
import { PointsList } from '@/components/points-list';
import { QuickAction } from '@/components/quick-action';
import { SectionHeading } from '@/components/section-heading';
import { StatTile } from '@/components/stat-tile';
import { TaskCard } from '@/components/task-card';
import {
  ADMIN_EVENTS,
  ADMIN_PROFILE,
  ADMIN_STATS,
  APPLICATIONS_TASK,
  LATEST_POINTS,
  POINTS_TASK,
} from '@/data/admin-dashboard';

/** Screen 14 of the design. Actions get a handler when their screens exist. */
export default function AdminDashboardScreen() {
  const openCreateEvent = () => router.push('/admin/create-event');
  const openAddPoints = () => router.push('/admin/add-points');

  return (
    <AdminTabScreen
      header={{
        hostId: ADMIN_PROFILE.hostId,
        hostLabel: ADMIN_PROFILE.hostLabel,
        title: `Hi ${ADMIN_PROFILE.firstName}`,
        subtitle: ADMIN_PROFILE.role,
        children: (
          <View className="mt-4 flex-row gap-2">
            <QuickAction label="New event" icon={Plus} isPrimary onPress={openCreateEvent} />
            <QuickAction label="Add points" icon={Award} onPress={openAddPoints} />
            <QuickAction label="Scan" icon={ScanLine} />
            <QuickAction label="Open call" icon={UserPlus} />
          </View>
        ),
      }}>
      <View className="px-gutter pb-6 pt-4">
        <View className="flex-row gap-2.5">
          {ADMIN_STATS.map((stat) => (
            <StatTile key={stat.id} label={stat.label} value={stat.value} />
          ))}
        </View>

        <View className="mt-3">
          <TaskCard {...POINTS_TASK} tone="warning" onPress={openAddPoints} />
        </View>

        <View className="mt-5 gap-2.5">
          <SectionHeading
            title="CS events"
            actionLabel="+ New"
            onActionPress={openCreateEvent}
          />
          <AdminEventList events={ADMIN_EVENTS} />
        </View>

        <View className="mt-3">
          <TaskCard {...APPLICATIONS_TASK} />
        </View>

        <View className="mt-5 gap-2.5">
          <SectionHeading title="Latest points you added" />
          <PointsList entries={LATEST_POINTS} />
        </View>
      </View>
    </AdminTabScreen>
  );
}
