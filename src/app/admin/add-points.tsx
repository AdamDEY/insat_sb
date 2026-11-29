import { router } from 'expo-router';
import { LinkButton } from 'heroui-native';
import { Upload } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { MemberPicker } from '@/components/member-picker';
import { PointsRulePicker } from '@/components/points-rule-picker';
import { SelectField } from '@/components/select-field';
import { UploadZone } from '@/components/upload-zone';
import { LINKED_EVENT_OPTIONS, MEMBERS, SAMPLE_AWARD } from '@/data/award-points';
import { POINTS_RULES } from '@/data/points-rules';
import { useAdminHost } from '@/hooks/useAdminHost';
import { getPointsInfo } from '@/lib/points';

const RULE_GROUPS = [
  {
    title: 'Contributions',
    rules: POINTS_RULES.filter((rule) => rule.source === 'contribution'),
  },
  {
    title: 'Positions (SB board approves)',
    rules: POINTS_RULES.filter((rule) => rule.source === 'position'),
  },
];

/** Screen 16 of the design. Nothing is saved until there is a backend. */
export default function AddPointsScreen() {
  const { hostLabel } = useAdminHost();
  const [memberIds, setMemberIds] = useState<string[]>(SAMPLE_AWARD.memberIds);
  const [ruleId, setRuleId] = useState(SAMPLE_AWARD.ruleId);
  const [event, setEvent] = useState(SAMPLE_AWARD.event);
  const [note, setNote] = useState(SAMPLE_AWARD.note);

  const rule = POINTS_RULES.find((item) => item.id === ruleId);
  const count = memberIds.length;
  const summary =
    count === 0 || !rule
      ? 'Pick at least one member'
      : `${count} ${count === 1 ? 'member' : 'members'} × ${getPointsInfo(rule.points).label} · ${rule.label}`;

  return (
    <AdminFormScreen
      title="Add contribution points"
      subtitle={`Admin · ${hostLabel}`}
      footer={
        <View className="flex-1">
          <AppText variant="body" accessibilityLiveRegion="polite" className="font-bold text-ink">
            {summary}
          </AppText>
          <AppText variant="small" className="mb-3 mt-0.5">
            Logged under your name. Members see it on their activity page right away.
          </AppText>
          <AppButton
            label="Add points"
            size="md"
            isDisabled={count === 0}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}
          />
        </View>
      }>
      <FormSection title="1 · Who">
        <MemberPicker members={MEMBERS} selectedIds={memberIds} onChange={setMemberIds} />
        <AppText variant="small">Pick several people to credit a whole crew at once.</AppText>
      </FormSection>

      <FormSection
        title="2 · What they did"
        action={
          // Closes this form: the rulebook lives in the Points tab.
          <LinkButton
            className="-my-3 min-h-touch"
            onPress={() => router.dismissTo('/admin/points')}>
            <LinkButton.Label className="font-ui text-meta font-semibold text-accent">
              All rules
            </LinkButton.Label>
          </LinkButton>
        }>
        <PointsRulePicker groups={RULE_GROUPS} value={ruleId} onChange={setRuleId} />
      </FormSection>

      <FormSection title="3 · Details">
        <SelectField
          label="Linked event"
          options={LINKED_EVENT_OPTIONS}
          value={event}
          onChange={setEvent}
        />
        <FormField label="Note" value={note} onChangeText={setNote} />
        <UploadZone actionLabel="Attach a photo as proof (optional)" icon={Upload} className="h-12" />
      </FormSection>
    </AdminFormScreen>
  );
}
