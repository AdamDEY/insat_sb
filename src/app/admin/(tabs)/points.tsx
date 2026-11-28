import { router } from 'expo-router';
import { LinkButton } from 'heroui-native';
import { View } from 'react-native';

import { AdminTabScreen } from '@/components/admin-tab-screen';
import { AppButton } from '@/components/app-button';
import { AuditList } from '@/components/audit-list';
import { BulletCard } from '@/components/bullet-card';
import { GroupLabel } from '@/components/group-label';
import { RuleList } from '@/components/rule-list';
import { ADMIN_PROFILE } from '@/data/admin-dashboard';
import { AUDIT_LOG, SAFEGUARDS } from '@/data/points-log';
import { POINTS_RULES, POINTS_SOURCE_LABELS } from '@/data/points-rules';
import type { PointsSource } from '@/types/points';

const SOURCES: readonly PointsSource[] = ['attendance', 'contribution', 'position'];

/** Screen 17 of the design. */
export default function AdminPointsScreen() {
  return (
    <AdminTabScreen
      header={{
        hostId: ADMIN_PROFILE.hostId,
        hostLabel: ADMIN_PROFILE.hostLabel,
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

        <GroupLabel
          action={
            // Does nothing until there is a log to export.
            <LinkButton className="-my-3 min-h-touch" accessibilityLabel="Export audit log">
              <LinkButton.Label className="font-ui text-small font-semibold text-accent">
                Export
              </LinkButton.Label>
            </LinkButton>
          }>
          Audit log · whole branch
        </GroupLabel>
        <AuditList entries={AUDIT_LOG} />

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
