import { useState } from 'react';
import { View } from 'react-native';

import { AdminTabScreen } from '@/components/admin-tab-screen';
import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { InfoBanner } from '@/components/info-banner';
import { SelectField } from '@/components/select-field';
import { TeamGroup } from '@/components/team-group';
import { ADMIN_POSITION_LONG, SUBUNIT_OPTIONS } from '@/data/team';
import { useAdminHost } from '@/hooks/useAdminHost';
import { useAdmins } from '@/hooks/useAdmins';
import { toTeamGroups } from '@/lib/admins';
import type { SubunitId } from '@/types/subunit';
import type { TeamAdmin } from '@/types/team';

type Removal = { subunitId: SubunitId; subunitName: string; admin: TeamAdmin };

/** Screen 18 of the design. Only the SB board admin gives or removes access. */
export default function AdminTeamScreen() {
  const { hostId, hostLabel, isBoard } = useAdminHost();
  const { admins, hasLoadFailed, reload, grant, remove, isSaving, failure } = useAdmins(isBoard);
  const [email, setEmail] = useState('');
  const [subunit, setSubunit] = useState(SUBUNIT_OPTIONS[0]);
  const [removal, setRemoval] = useState<Removal>();

  const groups = toTeamGroups(admins ?? []);
  const current = groups.find((group) => group.hostId === subunit.value)?.admins[0];

  const giveAccess = async () => {
    if (await grant(subunit.value as SubunitId, email.trim())) setEmail('');
  };

  return (
    <AdminTabScreen
      header={{
        hostId,
        hostLabel,
        title: 'Team & admin access',
        titleVariant: 'titleS',
        subtitle: `Each subunit has one admin: its ${ADMIN_POSITION_LONG}.`,
      }}>
      <View className="px-gutter pb-6 pt-4">
        {isBoard ? (
          <>
            <FormSection title="Give admin access">
              <FormField
                label="Email"
                placeholder="name@insat.ucar.tn"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
              />
              <SelectField
                label="Subunit"
                options={SUBUNIT_OPTIONS}
                value={subunit}
                onChange={setSubunit}
              />
              {current ? (
                <InfoBanner message={`This replaces ${current.name} as the ${subunit.label} admin.`} />
              ) : null}
              {failure ? (
                <View accessibilityLiveRegion="polite">
                  <InfoBanner tone="warning" message={failure} />
                </View>
              ) : null}
              <AppButton
                label={isSaving ? 'Giving access…' : 'Give access'}
                size="md"
                isDisabled={isSaving || !email.trim()}
                onPress={giveAccess}
              />
            </FormSection>

            {hasLoadFailed ? (
              <View accessibilityLiveRegion="polite" className="mt-4 gap-2.5">
                <InfoBanner tone="warning" message="The admin list couldn’t be loaded." />
                <AppButton label="Try again" variant="outline" size="md" onPress={reload} />
              </View>
            ) : null}
            {!admins && !hasLoadFailed ? (
              <AppText variant="meta" className="mt-4">
                Loading admins…
              </AppText>
            ) : null}
            {groups.map((group) => (
              <TeamGroup
                key={group.hostId}
                group={group}
                onRemove={
                  group.hostId === 'sb'
                    ? undefined
                    : (admin) =>
                        setRemoval({ subunitId: group.hostId, subunitName: group.title, admin })
                }
              />
            ))}
          </>
        ) : (
          <InfoBanner message="Only the SB board admin can give or remove admin access." />
        )}
      </View>
      <ConfirmDialog
        isOpen={removal !== undefined}
        title="Remove admin access?"
        message={
          removal
            ? `${removal.admin.name} will no longer be the ${removal.subunitName} admin.`
            : ''
        }
        confirmLabel="Remove access"
        onCancel={() => setRemoval(undefined)}
        onConfirm={() => {
          if (removal) void remove(removal.subunitId);
          setRemoval(undefined);
        }}
      />
    </AdminTabScreen>
  );
}
