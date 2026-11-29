import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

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
import { useAsyncData } from '@/hooks/useAsyncData';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import { applyToCall, fetchCall } from '@/lib/calls-api';

/** Screens 21 and 22 of the design: an open call and the application to one or more positions. */
export default function OpenCallScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback(() => fetchCall(id), [id]);
  const { data, hasFailed, reload } = useAsyncData(load);
  const { run, isBusy, failure } = useAction();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [motivation, setMotivation] = useState('');
  const call = data?.call;

  if (!call) {
    return (
      <Screen>
        <ScreenHeader title={data ? 'Call not found' : 'Open call'} showBack />
        <DataState isLoading={!data} hasFailed={hasFailed} onRetry={reload} />
      </Screen>
    );
  }

  const isOpen = isCallOpen(call);
  const canApply = isOpen && data.applications.length < call.positions.length;
  const count = selectedIds.length;

  const apply = async () => {
    if (await run(() => applyToCall(call.id, selectedIds, motivation))) {
      setSelectedIds([]);
      setMotivation('');
      reload();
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
        applications={data.applications}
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
