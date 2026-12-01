import { router } from 'expo-router';
import { View } from 'react-native';

import { AdminTabScreen } from '@/components/admin-tab-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { AuditList } from '@/components/audit-list';
import { BulletCard } from '@/components/bullet-card';
import { DataState } from '@/components/data-state';
import { FailureBanner } from '@/components/failure-banner';
import { GroupLabel } from '@/components/group-label';
import { RuleList } from '@/components/rule-list';
import { POINTS_RULES, POINTS_SOURCE_LABELS, SAFEGUARDS } from '@/data/points-rules';
import { useAction } from '@/hooks/useAction';
import { useAdminHost } from '@/hooks/useAdminHost';
import { usePointsLog } from '@/hooks/usePointsLog';
import { revokeAward } from '@/lib/points-api';
import { queryKeys } from '@/lib/query-keys';
import type { PointsSource } from '@/types/points';

const SOURCES: readonly PointsSource[] = ['attendance', 'contribution', 'position'];

/** Screen 17 of the design. */
export default function AdminPointsScreen() {
  const { hostId, hostLabel } = useAdminHost();
  const { data: log, isError, refetch } = usePointsLog();
  const { run, isBusy, failure } = useAction([
    queryKeys.pointsLog,
    queryKeys.points,
    queryKeys.ranking,
  ]);

  return (
    <AdminTabScreen
      header={{
        hostId,
        hostLabel,
        title: 'Points rules',
        titleVariant: 'titleS',
        subtitle: 'One rulebook for all subunits · edited only by the SB board',
      }}>
      <View className="px-gutter pb-6">
        {SOURCES.map((source) => (
          <View key={source}>
            <GroupLabel>{POINTS_SOURCE_LABELS[source]}</GroupLabel>
            <RuleList rules={POINTS_RULES.filter((rule) => rule.source === source)} />
          </View>
        ))}

        <GroupLabel>Safeguards</GroupLabel>
        <BulletCard items={SAFEGUARDS} />

        <GroupLabel>Audit log · whole branch</GroupLabel>
        <View className="gap-2.5">
          <DataState isLoading={!log} hasFailed={isError} onRetry={() => void refetch()} />
          <FailureBanner message={failure} />
          {log?.length ? (
            <AuditList
              entries={log}
              isBusy={isBusy}
              onRevoke={(id, reason) => run(() => revokeAward(id, reason))}
            />
          ) : null}
          {log?.length === 0 ? (
            <AppText variant="meta">No contribution points have been added yet.</AppText>
          ) : null}
        </View>

        <AppButton
          label="Add contribution points"
          size="md"
          className="mt-4"
          onPress={() => router.push('/admin/add-points')}
        />
      </View>
    </AdminTabScreen>
  );
}
