import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { DateField } from '@/components/date-field';
import { FailureBanner } from '@/components/failure-banner';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { IconButton } from '@/components/icon-button';
import { LockedField } from '@/components/locked-field';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { getCallErrors } from '@/lib/calls';
import { createCall } from '@/lib/calls-api';
import { queryKeys } from '@/lib/query-keys';
import type { CallDraft } from '@/types/call';

const EMPTY_CALL: CallDraft = {
  title: '',
  description: '',
  positions: [{ key: 0, title: '', seats: '1' }],
};

/** Screen 24 of the design: an open call and the positions members can apply to. */
export default function CreateCallScreen() {
  const { hostId, hostLabel } = useAdminHost();
  const [draft, setDraft] = useState(EMPTY_CALL);
  const [showsErrors, setShowsErrors] = useState(false);
  const { run, isBusy, failure } = useAction([queryKeys.calls]);
  const errors = showsErrors ? getCallErrors(draft) : {};

  const setPosition = (key: number, change: { title?: string; seats?: string }) =>
    setDraft((current) => ({
      ...current,
      positions: current.positions.map((position) =>
        position.key === key ? { ...position, ...change } : position,
      ),
    }));

  const publish = async () => {
    setShowsErrors(true);
    if (Object.keys(getCallErrors(draft)).length > 0) return;
    if (await run(() => createCall(draft, hostId))) {
      if (router.canGoBack()) router.back();
      else router.replace('/admin');
    }
  };

  return (
    <AdminFormScreen
      title="New open call"
      subtitle={`Admin · ${hostLabel}`}
      footer={
        <AppButton
          label={isBusy ? 'Publishing…' : 'Publish call'}
          size="md"
          className="flex-1"
          isDisabled={isBusy}
          onPress={publish}
        />
      }>
      <FormSection title="The call">
        <LockedField label="Host" value={hostLabel} helper="Set by your role." />
        <FormField
          label="Title"
          placeholder="Hackathon organizing team"
          value={draft.title}
          error={errors.title}
          onChangeText={(title) => setDraft((current) => ({ ...current, title }))}
        />
        <FormField
          label="Description"
          multiline
          value={draft.description}
          onChangeText={(description) => setDraft((current) => ({ ...current, description }))}
        />
        <DateField
          label="Apply by"
          value={draft.applyBy}
          initialDate={new Date()}
          error={errors.applyBy}
          onChange={(applyBy) => setDraft((current) => ({ ...current, applyBy }))}
        />
      </FormSection>

      <FormSection title="Positions">
        {draft.positions.map((position, index) => (
          <View key={position.key} className="flex-row items-end gap-2">
            <FormField
              label={`Position ${index + 1}`}
              placeholder={index === 0 ? 'Logistics' : undefined}
              containerClassName="flex-1"
              value={position.title}
              onChangeText={(title) => setPosition(position.key, { title })}
            />
            <FormField
              label="Seats"
              containerClassName="w-16"
              keyboardType="number-pad"
              value={position.seats}
              onChangeText={(seats) => setPosition(position.key, { seats })}
            />
            <IconButton
              icon={Trash2}
              accessibilityLabel={`Remove position ${index + 1}`}
              isDisabled={draft.positions.length === 1}
              onPress={() =>
                setDraft((current) => ({
                  ...current,
                  positions: current.positions.filter((item) => item.key !== position.key),
                }))
              }
            />
          </View>
        ))}
        {errors.positions ? (
          <AppText variant="small" className="text-danger">
            {errors.positions}
          </AppText>
        ) : null}
        <AppButton
          label="Add a position"
          variant="outline"
          size="sm"
          onPress={() =>
            setDraft((current) => ({
              ...current,
              positions: [
                ...current.positions,
                { key: Math.max(...current.positions.map((item) => item.key)) + 1, title: '', seats: '1' },
              ],
            }))
          }
        />
      </FormSection>
      <FailureBanner message={failure} />
    </AdminFormScreen>
  );
}
