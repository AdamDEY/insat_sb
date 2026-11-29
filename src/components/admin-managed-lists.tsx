import { router } from 'expo-router';
import { View } from 'react-native';

import { AdminCallList } from '@/components/admin-call-list';
import { AdminEventList } from '@/components/admin-event-list';
import { AppText } from '@/components/app-text';
import { SectionHeading } from '@/components/section-heading';
import { toAdminEventRow } from '@/lib/events';
import type { OpenCall } from '@/types/call';
import type { EventItem } from '@/types/event';

type AdminManagedListsProps = {
  events: readonly EventItem[];
  calls: readonly OpenCall[];
};

/** The admin's events and open calls, each with a way to add one. */
export function AdminManagedLists({ events, calls }: AdminManagedListsProps) {
  return (
    <View className="gap-5">
      <View className="gap-2.5">
        <SectionHeading
          title="Events"
          actionLabel="+ New"
          onActionPress={() => router.push('/admin/create-event')}
        />
        {events.length > 0 ? (
          <AdminEventList
            events={events.map((event) => toAdminEventRow(event))}
            onPress={(id) =>
              router.push({ pathname: '/admin/manage-event/[id]', params: { id } })
            }
          />
        ) : (
          <AppText variant="meta">No events yet.</AppText>
        )}
      </View>
      <View className="gap-2.5">
        <SectionHeading
          title="Open calls"
          actionLabel="+ New"
          onActionPress={() => router.push('/admin/create-call')}
        />
        {calls.length > 0 ? (
          <AdminCallList
            calls={calls}
            onPress={(id) => router.push({ pathname: '/admin/review-call/[id]', params: { id } })}
          />
        ) : (
          <AppText variant="meta">No open calls yet.</AppText>
        )}
      </View>
    </View>
  );
}
