import { router, useLocalSearchParams } from 'expo-router';
import { ScanLine } from 'lucide-react-native';
import { useState } from 'react';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { FormSection } from '@/components/form-section';
import { StatusPill } from '@/components/status-pill';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useEvent } from '@/hooks/useEvent';
import { formatShortDate, toAdminEventRow } from '@/lib/events';
import { deleteDraftEvent, setEventStatus } from '@/lib/events-api';
import { queryKeys } from '@/lib/query-keys';

/** One event as its admin sees it: figures, then publish, cancel or delete. */
export default function ManageEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hostLabel } = useAdminHost();
  const { data: event, isError, refetch } = useEvent(id);
  const { run, isBusy, failure } = useAction([queryKeys.events, queryKeys.tickets]);
  const [confirming, setConfirming] = useState<'cancel' | 'delete'>();

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/admin');
  };

  return (
    <AdminFormScreen
      title="Manage event"
      subtitle={`Admin · ${hostLabel}`}
      footer={
        event?.status === 'draft' ? (
          <>
            <AppButton
              label="Delete draft"
              variant="destructive"
              size="md"
              className="flex-1 px-2"
              isDisabled={isBusy}
              onPress={() => setConfirming('delete')}
            />
            <AppButton
              label="Publish"
              size="md"
              className="flex-1"
              isDisabled={isBusy}
              onPress={() => void run(() => setEventStatus(event.id, 'published'))}
            />
          </>
        ) : event?.status === 'published' ? (
          <AppButton
            label="Cancel event"
            variant="destructive"
            size="md"
            className="flex-1"
            isDisabled={isBusy}
            onPress={() => setConfirming('cancel')}
          />
        ) : (
          <AppButton label="Back" variant="outline" size="md" className="flex-1" onPress={leave} />
        )
      }>
      <DataState isLoading={event === undefined} hasFailed={isError} onRetry={() => void refetch()} />
      {event === null ? <AppText>This event no longer exists.</AppText> : null}
      {event ? (
        <>
          <FormSection title={event.title} action={<StatusPill status={toAdminEventRow(event).status} />}>
            <AppText>
              {formatShortDate(event.startsAt)} · {event.time} · {event.location}
            </AppText>
            <AppText>Registration closes {formatShortDate(event.registrationCloses)}</AppText>
          </FormSection>
          <FormSection title="Registrations">
            <AppText>
              {event.confirmedCount} of {event.seats} seats taken
            </AppText>
            <AppText>{event.waitlistCount} on the waitlist</AppText>
            {event.status === 'published' ? (
              <AppButton
                label="Attendance and scanner"
                variant="outline"
                size="md"
                icon={ScanLine}
                onPress={() =>
                  router.push({ pathname: '/admin/attendance/[id]', params: { id: event.id } })
                }
              />
            ) : null}
          </FormSection>
        </>
      ) : null}
      <FailureBanner message={failure} />
      <ConfirmDialog
        isOpen={confirming !== undefined}
        title={confirming === 'delete' ? 'Delete this draft?' : 'Cancel this event?'}
        message={
          confirming === 'delete'
            ? 'The draft is removed for good.'
            : 'Registration closes and members see it as cancelled. This can’t be undone.'
        }
        confirmLabel={confirming === 'delete' ? 'Delete draft' : 'Cancel event'}
        dismissLabel={confirming === 'delete' ? 'Keep draft' : 'Keep event'}
        onCancel={() => setConfirming(undefined)}
        onConfirm={async () => {
          const action = confirming;
          setConfirming(undefined);
          if (!event || !action) return;
          if (action === 'delete') {
            if (await run(() => deleteDraftEvent(event.id))) leave();
          } else {
            await run(() => setEventStatus(event.id, 'cancelled'));
          }
        }}
      />
    </AdminFormScreen>
  );
}
