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
import { HOST_OPTIONS, SUBUNIT_OPTIONS } from '@/data/team';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useManagedItems } from '@/hooks/useManagedItems';
import { useMemberSearch } from '@/hooks/useMemberSearch';
import { formatShortDate } from '@/lib/events';
import { formatSemester, getPointsInfo, getSemester, isPositionRule } from '@/lib/points';
import { awardPoints } from '@/lib/points-api';
import { queryKeys } from '@/lib/query-keys';
import type { Member } from '@/types/member';
import type { AwardRuleId, ContributionRuleId } from '@/types/points';
import type { SubunitId } from '@/types/subunit';

const CONTRIBUTIONS = {
  title: 'Contributions',
  rules: POINTS_RULES.filter((rule) => rule.source === 'contribution'),
};
const POSITIONS = {
  title: 'Positions (SB board approves)',
  rules: POINTS_RULES.filter((rule) => rule.source === 'position'),
};

const NO_EVENT = { value: 'none', label: 'No event (club work)' };

/** Screen 16 of the design, without photo proof. Only the SB board admin sees positions. */
export default function AddPointsScreen() {
  const { hostLabel, isBoard } = useAdminHost();
  const { data } = useManagedItems();
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [ruleId, setRuleId] = useState('');
  const [event, setEvent] = useState(NO_EVENT);
  const [note, setNote] = useState('');
  const [subunit, setSubunit] = useState<string>();
  const isPosition = ruleId !== '' && isPositionRule(ruleId as AwardRuleId);
  const eventId = isPosition || event.value === NO_EVENT.value ? undefined : event.value;
  // The board's positions belong to the branch, and a chair to one of the subunits.
  const subunitOptions = ruleId === 'chair' ? SUBUNIT_OPTIONS : HOST_OPTIONS;
  const chosenSubunit = subunitOptions.find((option) => option.value === subunit);
  const subunitId = ruleId === 'sb-board' ? 'sb' : chosenSubunit?.value;
  const search = useMemberSearch(query, eventId);
  const { run, isBusy, failure } = useAction([queryKeys.points, queryKeys.pointsLog, queryKeys.ranking]);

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
  const isReady = count > 0 && rule !== undefined && (!isPosition || subunitId !== undefined);
  const summary =
    count === 0
      ? 'Pick at least one member'
      : !rule
        ? 'Choose what they did'
        : isPosition && !subunitId
          ? 'Choose the subunit'
          : `${count} ${count === 1 ? 'member' : 'members'} × ${getPointsInfo(rule.points).label} · ${rule.label}`;

  const submit = async () => {
    const common = { memberIds: members.map((member) => member.id), note: note.trim() };
    const chosen = ruleId as AwardRuleId;
    const added = await run(() =>
      awardPoints(
        isPositionRule(chosen)
          ? { ...common, ruleId: chosen, subunitId: subunitId as SubunitId }
          : { ...common, ruleId: chosen as ContributionRuleId, eventId },
      ),
    );
    // Lands on the log, where the new entries show.
    if (added) router.dismissTo('/admin/points');
  };

  return (
    <AdminFormScreen
      title={isBoard ? 'Add points' : 'Add contribution points'}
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
        <PointsRulePicker
          groups={isBoard ? [CONTRIBUTIONS, POSITIONS] : [CONTRIBUTIONS]}
          value={ruleId}
          onChange={setRuleId}
        />
      </FormSection>

      <FormSection title="3 · Details">
        {isPosition ? (
          <>
            {ruleId === 'sb-board' ? null : (
              <SelectField
                label="Subunit"
                options={subunitOptions}
                value={chosenSubunit}
                onChange={(option) => setSubunit(option.value)}
              />
            )}
            <AppText variant="small">
              Counts for the current semester, {formatSemester(getSemester(new Date()))}.
            </AppText>
          </>
        ) : (
          <SelectField
            label="Linked event"
            options={eventOptions}
            value={event}
            onChange={setEvent}
          />
        )}
        <FormField label="Note (optional)" maxLength={300} value={note} onChangeText={setNote} />
      </FormSection>
    </AdminFormScreen>
  );
}
