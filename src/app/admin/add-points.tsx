import { router } from 'expo-router';
import { LinkButton } from 'heroui-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AdminFormScreen } from '@/components/admin-form-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { MemberPicker } from '@/components/member-picker';
import { PointsRulePicker } from '@/components/points-rule-picker';
import { SelectField } from '@/components/select-field';
import { POINTS_RULES } from '@/data/points-rules';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useManagedItems } from '@/hooks/useManagedItems';
import { useMemberSearch } from '@/hooks/useMemberSearch';
import { formatShortDate } from '@/lib/events';
import { getPointsInfo } from '@/lib/points';
import { awardPoints } from '@/lib/points-api';
import { queryKeys } from '@/lib/query-keys';
import type { Member } from '@/types/member';
import type { ContributionRuleId } from '@/types/points';

const RULE_GROUPS = [
  {
    title: 'Contributions',
    rules: POINTS_RULES.filter((rule) => rule.source === 'contribution'),
  },
];

const NO_EVENT = { value: 'none', label: 'No event (club work)' };

/** Screen 16 of the design, without positions or photo proof. */
export default function AddPointsScreen() {
  const { hostLabel } = useAdminHost();
  const { data } = useManagedItems();
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [ruleId, setRuleId] = useState('');
  const [event, setEvent] = useState(NO_EVENT);
  const [note, setNote] = useState('');
  const eventId = event.value === NO_EVENT.value ? undefined : event.value;
  const search = useMemberSearch(query, eventId);
  const { run, isBusy, failure } = useAction([queryKeys.points, queryKeys.pointsLog]);

  const eventOptions = [
    NO_EVENT,
    ...(data?.events ?? [])
      .filter((item) => item.status === 'published')
      .map((item) => ({
        value: item.id,
        label: `${item.title} · ${formatShortDate(item.startsAt)}`,
      })),
  ];
  const rule = POINTS_RULES.find((item) => item.id === ruleId);
  const count = members.length;
  const isReady = count > 0 && rule !== undefined;
  const summary =
    count === 0
      ? 'Pick at least one member'
      : !rule
        ? 'Choose what they did'
        : `${count} ${count === 1 ? 'member' : 'members'} × ${getPointsInfo(rule.points).label} · ${rule.label}`;

  const submit = async () => {
    const added = await run(() =>
      awardPoints({
        memberIds: members.map((member) => member.id),
        ruleId: ruleId as ContributionRuleId,
        eventId,
        note: note.trim(),
      }),
    );
    // Lands on the log, where the new entries show.
    if (added) router.dismissTo('/admin/points');
  };

  return (
    <AdminFormScreen
      title="Add contribution points"
      subtitle={`Admin · ${hostLabel}`}
      footer={
        <View className="flex-1">
          {/* Beside the button, so a refusal is seen wherever the form is scrolled. */}
          {failure ? (
            <View className="mb-2.5">
              <FailureBanner message={failure} />
            </View>
          ) : null}
          <AppText variant="body" accessibilityLiveRegion="polite" className="font-bold text-ink">
            {summary}
          </AppText>
          <AppText variant="small" className="mb-3 mt-0.5">
            Logged under your name. Members see it on their activity page right away.
          </AppText>
          <AppButton
            label={isBusy ? 'Adding…' : 'Add points'}
            size="md"
            isDisabled={!isReady || isBusy}
            onPress={() => void submit()}
          />
        </View>
      }>
      <FormSection title="1 · Who">
        <MemberPicker
          query={query}
          onQueryChange={setQuery}
          results={search.data}
          selected={members}
          onChange={setMembers}
        />
        <DataState
          isLoading={!search.data}
          hasFailed={search.isError}
          onRetry={() => void search.refetch()}
        />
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
          options={eventOptions}
          value={event}
          onChange={setEvent}
        />
        <FormField label="Note (optional)" maxLength={300} value={note} onChangeText={setNote} />
      </FormSection>
    </AdminFormScreen>
  );
}
