import { router } from 'expo-router';
import { ControlField, Label } from 'heroui-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { ChoiceTags } from '@/components/choice-tags';
import { DateField } from '@/components/date-field';
import { FailureBanner } from '@/components/failure-banner';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { LockedField } from '@/components/locked-field';
import { PointsSummary } from '@/components/points-summary';
import {
  ATTENDANCE_REQUIREMENTS,
  EMPTY_EVENT,
  EVENT_KINDS,
  getAttendancePoints,
} from '@/data/event-form';
import { SUBUNITS } from '@/data/subunits';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getEventErrors } from '@/lib/events';
import { createEvent } from '@/lib/events-api';
import { queryKeys } from '@/lib/query-keys';
import { getPointsInfo } from '@/lib/points';
import type { EventStatus } from '@/types/event';

/** Screen 15 of the design. The cover image and notifications aren't built yet. */
export default function CreateEventScreen() {
  const { hostId, hostLabel } = useAdminHost();
  const { draft, setField } = useEventDraft(EMPTY_EVENT);
  const { run, isBusy, failure } = useAction([queryKeys.events]);
  const [showsErrors, setShowsErrors] = useState(false);
  const errors = showsErrors ? getEventErrors(draft) : {};
  const kindLabel = EVENT_KINDS.find((kind) => kind.value === draft.kind)?.label ?? '';
  const coHostOptions = Object.values(SUBUNITS)
    .filter((subunit) => subunit.id !== hostId)
    .map((subunit) => ({ value: subunit.id, label: subunit.name }));

  const save = async (status: EventStatus) => {
    setShowsErrors(true);
    if (Object.keys(getEventErrors(draft)).length > 0) return;
    if (await run(() => createEvent(draft, hostId, status))) {
      if (router.canGoBack()) router.back();
      else router.replace('/admin');
    }
  };

  return (
    <AdminFormScreen
      title="New event"
      subtitle={`Admin · ${hostLabel}`}
      footer={
        <>
          <AppButton
            label="Save draft"
            variant="outline"
            size="md"
            className="flex-1 px-2"
            isDisabled={isBusy}
            onPress={() => save('draft')}
          />
          <AppButton
            label={isBusy ? 'Saving…' : 'Publish'}
            size="md"
            className="flex-2"
            isDisabled={isBusy}
            onPress={() => save('published')}
          />
        </>
      }>
      <FormSection title="Basics">
        <LockedField label="Host" value={hostLabel} helper="Set by your role." />
        <ChoiceTags
          label="Co-hosts"
          selectionMode="multiple"
          options={coHostOptions}
          selected={draft.coHostIds}
          onChange={(ids) => setField('coHostIds', ids)}
        />
        <FormField
          label="Title"
          value={draft.title}
          error={errors.title}
          onChangeText={(text) => setField('title', text)}
        />
        <ChoiceTags
          label="Type"
          selectionMode="single"
          options={EVENT_KINDS}
          selected={[draft.kind]}
          onChange={([kind]) => setField('kind', kind)}
        />
        <FormField
          label="Description"
          multiline
          value={draft.description}
          onChangeText={(text) => setField('description', text)}
        />
      </FormSection>

      <FormSection title="When & where">
        <DateField
          label="Date"
          value={draft.date}
          initialDate={new Date()}
          error={errors.date}
          onChange={(date) => setField('date', date)}
        />
        {draft.kind === 'hackathon' ? (
          <DateField
            label="End date (if it runs overnight)"
            value={draft.endDate}
            initialDate={new Date()}
            error={errors.endDate}
            onChange={(date) => setField('endDate', date)}
          />
        ) : null}
        <View className="flex-row gap-2.5">
          <FormField
            label="Starts"
            placeholder="09:00"
            containerClassName="flex-1"
            keyboardType="numbers-and-punctuation"
            value={draft.startsAt}
            error={errors.startsAt}
            onChangeText={(text) => setField('startsAt', text)}
          />
          <FormField
            label="Ends"
            placeholder="12:00"
            containerClassName="flex-1"
            keyboardType="numbers-and-punctuation"
            value={draft.endsAt}
            error={errors.endsAt}
            onChangeText={(text) => setField('endsAt', text)}
          />
        </View>
        <FormField
          label="Location"
          value={draft.location}
          error={errors.location}
          onChangeText={(text) => setField('location', text)}
        />
      </FormSection>

      <FormSection title="Registration">
        <FormField
          label="Seats"
          keyboardType="number-pad"
          value={draft.seats}
          error={errors.seats}
          onChangeText={(text) => setField('seats', text)}
        />
        <DateField
          label="Closes"
          value={draft.closes}
          initialDate={new Date()}
          error={errors.closes}
          onChange={(date) => setField('closes', date)}
        />
        <FormField
          label="What to bring"
          value={draft.whatToBring}
          onChangeText={(text) => setField('whatToBring', text)}
        />
        <FormField
          label="Trainers"
          placeholder="Names, separated by commas"
          value={draft.trainers}
          onChangeText={(text) => setField('trainers', text)}
        />
        <ControlField
          className="min-h-touch items-center"
          isSelected={draft.hasWaitlist}
          onSelectedChange={(value) => setField('hasWaitlist', value)}>
          <Label className="flex-1">
            <Label.Text className="font-ui text-body font-medium text-ink">
              Waitlist when full
            </Label.Text>
          </Label>
          <ControlField.Indicator variant="checkbox" />
        </ControlField>
      </FormSection>

      <PointsSummary
        title="Attendance & points"
        rows={[
          {
            label: `Points for attending (${kindLabel.toLowerCase()})`,
            value: getPointsInfo(getAttendancePoints(draft.kind)).label,
          },
          ...ATTENDANCE_REQUIREMENTS,
        ]}
        note="Points come from the official rules set by the SB board, so every event of the same type is worth the same."
      />
      <FailureBanner message={failure} />
    </AdminFormScreen>
  );
}
