import { router } from 'expo-router';
import { ControlField, Label } from 'heroui-native';
import { View } from 'react-native';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { ChoiceTags } from '@/components/choice-tags';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { LockedField } from '@/components/locked-field';
import { PointsSummary } from '@/components/points-summary';
import { SelectField } from '@/components/select-field';
import { UploadZone } from '@/components/upload-zone';
import { ADMIN_PROFILE } from '@/data/admin-dashboard';
import {
  ATTENDANCE_REQUIREMENTS,
  AUDIENCE_OPTIONS,
  EVENT_KINDS,
  getAttendancePoints,
  NOTIFY_OPTIONS,
  SAMPLE_DRAFT,
} from '@/data/event-form';
import { SUBUNITS } from '@/data/subunits';
import { useEventDraft } from '@/hooks/useEventDraft';
import { getPointsInfo } from '@/lib/points';

const CO_HOST_OPTIONS = Object.values(SUBUNITS)
  .filter((subunit) => subunit.id !== ADMIN_PROFILE.hostId)
  .map((subunit) => ({ value: subunit.id, label: subunit.name }));

/** Screen 15 of the design. Nothing is saved until there is a backend. */
export default function CreateEventScreen() {
  const { draft, setField } = useEventDraft(SAMPLE_DRAFT);
  const kindLabel = EVENT_KINDS.find((kind) => kind.value === draft.kind)?.label ?? '';

  return (
    <AdminFormScreen
      title="New event"
      subtitle={`Admin · ${ADMIN_PROFILE.hostLabel}`}
      footer={
        <>
          <AppButton label="Save draft" variant="outline" size="md" className="flex-1 px-2" />
          <AppButton
            label="Publish & notify"
            size="md"
            className="flex-2"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}
          />
        </>
      }>
      <FormSection title="Basics">
        <LockedField
          label="Host"
          value={ADMIN_PROFILE.hostLabel}
          helper="Set by your role. SB board admins can host for the whole branch."
        />
        <ChoiceTags
          label="Co-hosts"
          selectionMode="multiple"
          options={CO_HOST_OPTIONS}
          selected={draft.coHostIds}
          onChange={(ids) => setField('coHostIds', ids)}
        />
        <FormField
          label="Title"
          value={draft.title}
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
        <UploadZone label="Cover image" actionLabel="Upload a poster or photo" />
      </FormSection>

      <FormSection title="When & where">
        <FormField
          label="Date"
          value={draft.date}
          onChangeText={(text) => setField('date', text)}
        />
        <View className="flex-row gap-2.5">
          <FormField
            label="Starts"
            containerClassName="flex-1"
            keyboardType="numbers-and-punctuation"
            value={draft.startsAt}
            onChangeText={(text) => setField('startsAt', text)}
          />
          <FormField
            label="Ends"
            containerClassName="flex-1"
            keyboardType="numbers-and-punctuation"
            value={draft.endsAt}
            onChangeText={(text) => setField('endsAt', text)}
          />
        </View>
        <FormField
          label="Location"
          value={draft.location}
          onChangeText={(text) => setField('location', text)}
        />
      </FormSection>

      <FormSection title="Registration">
        <View className="flex-row gap-2.5">
          <FormField
            label="Seats"
            containerClassName="flex-1"
            keyboardType="number-pad"
            value={draft.seats}
            onChangeText={(text) => setField('seats', text)}
          />
          <FormField
            label="Closes"
            containerClassName="flex-1"
            value={draft.closes}
            onChangeText={(text) => setField('closes', text)}
          />
        </View>
        <SelectField
          label="Open to"
          options={AUDIENCE_OPTIONS}
          value={draft.audience}
          onChange={(option) => setField('audience', option)}
        />
        <FormField
          label="What to bring"
          value={draft.whatToBring}
          onChangeText={(text) => setField('whatToBring', text)}
        />
        <FormField
          label="Trainers"
          placeholder="Search members or add a guest"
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

      <SelectField
        label="Notify"
        options={NOTIFY_OPTIONS}
        value={draft.notify}
        onChange={(option) => setField('notify', option)}
      />
    </AdminFormScreen>
  );
}
