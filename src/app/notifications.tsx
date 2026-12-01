import { router } from 'expo-router';
import { LinkButton } from 'heroui-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { GroupLabel } from '@/components/group-label';
import { NotificationList } from '@/components/notification-list';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { useAction } from '@/hooks/useAction';
import { useNotifications } from '@/hooks/useNotifications';
import { useNow } from '@/hooks/useNow';
import { groupNotifications } from '@/lib/notifications';
import { markAllNotificationsRead, markNotificationRead } from '@/lib/notifications-api';
import { queryKeys } from '@/lib/query-keys';
import type { NotificationItem } from '@/types/notification';

/** Screen 08 of the design. */
export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  // Keeps the ages and the "Today" group current.
  const now = useNow();
  const { data, isError, refetch } = useNotifications();
  const { run, failure } = useAction([queryKeys.notifications]);
  const hasUnread = data?.some((item) => !item.isRead) ?? false;

  const open = (item: NotificationItem) => {
    if (!item.isRead) void run(() => markNotificationRead(item.id));

    if (item.kind === 'application') router.push('/applications');
    else if (item.kind === 'points') router.push('/activity');
    else if (item.eventId) {
      router.push({ pathname: '/event/[id]', params: { id: item.eventId } });
    }
  };

  return (
    <View className="flex-1">
      <Screen contentClassName="gap-3">
        <ScreenHeader
          title="Notifications"
          showBack
          action={
            hasUnread ? (
              <LinkButton
                className="min-h-touch"
                onPress={() => void run(markAllNotificationsRead)}>
                <LinkButton.Label className="font-ui text-label font-semibold text-accent">
                  Mark all read
                </LinkButton.Label>
              </LinkButton>
            ) : undefined
          }
        />
        <DataState isLoading={!data} hasFailed={isError} onRetry={() => void refetch()} />
        <FailureBanner message={failure} />
        {data?.length === 0 ? <AppText variant="meta">No notifications yet.</AppText> : null}
        {groupNotifications(data ?? [], now).map((group) => (
          <View key={group.title}>
            <GroupLabel>{group.title}</GroupLabel>
            <NotificationList items={group.items} onPress={open} />
          </View>
        ))}
      </Screen>
      {/* Keeps scrolled content out from under the status bar. */}
      <View
        pointerEvents="none"
        className="absolute start-0 end-0 top-0 bg-background"
        style={{ height: insets.top }}
      />
    </View>
  );
}
