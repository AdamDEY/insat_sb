import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { FormField } from '@/components/form-field';
import { InfoBanner } from '@/components/info-banner';
import { PositionPicker } from '@/components/position-picker';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SectionHeading } from '@/components/section-heading';
import { SUBUNITS } from '@/data/subunits';
import { useAction } from '@/hooks/useAction';
import { useCall } from '@/hooks/useCall';
import { useMyApplications } from '@/hooks/useMyApplications';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import { applyToCall } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';

/** Screens 21 and 22 of the design: an open call and the application to one or more positions. */
export default function OpenCallScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: call, isError, refetch } = useCall(id);
  const mine = useMyApplications();
  const { run, isBusy, failure } = useAction([queryKeys.applications, queryKeys.calls]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [motivation, setMotivation] = useState('');
  const applications = mine.data?.filter((application) => application.callId === id);

  if (!call || !applications) {
    return (
      <Screen>
        <ScreenHeader title={call === null ? 'Call not found' : 'Open call'} showBack />
        <DataState
          isLoading={call !== null}
          hasFailed={isError || mine.isError}
          onRetry={() => {
            void refetch();
            void mine.refetch();
          }}
        />
      </Screen>
    );
  }

  const isOpen = isCallOpen(call);
  const canApply = isOpen && applications.length < call.positions.length;
  const count = selectedIds.length;

  const apply = async () => {
    if (await run(() => applyToCall(call.id, selectedIds, motivation))) {
      setSelectedIds([]);
      setMotivation('');
    }
  };

  return (
    <Screen
      footer={
        canApply ? (
          <AppButton
            label={
              isBusy
                ? 'Sending…'
                : count > 1
                  ? `Apply to ${count} positions`
                  : 'Apply'
            }
            size="md"
            isDisabled={isBusy || count === 0 || !motivation.trim()}
            onPress={apply}
          />
        ) : undefined
      }>
      <ScreenHeader title={call.title} subtitle={SUBUNITS[call.hostId].name} showBack />
      <AppText variant="meta">{getCallMeta(call)}</AppText>
      {call.description ? <AppText>{call.description}</AppText> : null}
      {!isOpen ? <InfoBanner message="This call is closed." /> : null}
      <SectionHeading title={canApply ? 'Choose one or more positions' : 'Positions'} />
      <PositionPicker
        positions={call.positions}
        applications={applications}
        selectedIds={selectedIds}
        onChange={setSelectedIds}
        isDisabled={!isOpen}
      />
      {canApply ? (
        <FormField
          label="Why do you want to help?"
          multiline
          maxLength={1000}
          value={motivation}
          onChangeText={setMotivation}
        />
      ) : null}
      <FailureBanner message={failure} />
    </Screen>
  );
}
