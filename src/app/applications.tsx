import { router } from 'expo-router';
import { useState } from 'react';
import { PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { StatusPill } from '@/components/status-pill';
import { useAction } from '@/hooks/useAction';
import { useMyApplications } from '@/hooks/useMyApplications';
import { APPLICATION_STATUS_PILLS } from '@/lib/calls';
import { withdrawApplication } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';
import type { MyApplication } from '@/types/call';

/** Screen 23 of the design. */
export default function ApplicationsScreen() {
  const { data, isError, refetch } = useMyApplications();
  const { run, isBusy, failure } = useAction([queryKeys.applications]);
  const [withdrawing, setWithdrawing] = useState<MyApplication>();

  return (
    <Screen>
      <ScreenHeader title="My applications" showBack />
      <DataState isLoading={!data} hasFailed={isError} onRetry={() => void refetch()} />
      {data?.length === 0 ? <AppText>You haven’t applied to anything yet.</AppText> : null}
      <FailureBanner message={failure} />
      {data?.map((application) => (
        <View
          key={application.id}
          className="gap-2.5 rounded-card border border-border bg-surface p-3.5">
          <PressableFeedback
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: '/call/[id]', params: { id: application.callId } })
            }
            className="min-h-touch flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-0.5">
              <AppText variant="cardTitle">{application.positionTitle}</AppText>
              <AppText variant="meta">{application.callTitle}</AppText>
            </View>
            <StatusPill status={APPLICATION_STATUS_PILLS[application.status]} />
          </PressableFeedback>
          {application.status === 'under_review' ? (
            <AppButton
              label="Withdraw"
              variant="outline"
              size="sm"
              isDisabled={isBusy}
              onPress={() => setWithdrawing(application)}
            />
          ) : null}
        </View>
      ))}
      <ConfirmDialog
        isOpen={withdrawing !== undefined}
        title="Withdraw this application?"
        message={withdrawing ? `${withdrawing.positionTitle} · ${withdrawing.callTitle}` : ''}
        confirmLabel="Withdraw"
        onCancel={() => setWithdrawing(undefined)}
        onConfirm={async () => {
          const target = withdrawing;
          setWithdrawing(undefined);
          if (target) await run(() => withdrawApplication(target.id));
        }}
      />
    </Screen>
  );
}
