import { useState } from 'react';
import { View } from 'react-native';

import { AdminTabScreen } from '@/components/admin-tab-screen';
import { AppButton } from '@/components/app-button';
import { FormField } from '@/components/form-field';
import { FormSection } from '@/components/form-section';
import { InfoBanner } from '@/components/info-banner';
import { PermissionList } from '@/components/permission-list';
import { SelectField } from '@/components/select-field';
import { TeamGroup } from '@/components/team-group';
import {
  DEFAULT_PERMISSION_IDS,
  PERMISSIONS,
  POSITION_OPTIONS,
  POSITION_POINTS_NOTE,
  SUBUNIT_OPTIONS,
  TEAM_GROUPS,
} from '@/data/team';

/** Screen 18 of the design, drawn for the SB board. Nothing is saved yet. */
export default function AdminTeamScreen() {
  const [email, setEmail] = useState('');
  const [subunit, setSubunit] = useState(SUBUNIT_OPTIONS[0]);
  const [position, setPosition] = useState(POSITION_OPTIONS[0]);
  const [permissionIds, setPermissionIds] = useState(DEFAULT_PERMISSION_IDS);

  return (
    <AdminTabScreen
      header={{
        hostId: 'sb',
        hostLabel: 'SB Board',
        title: 'Team & admin access',
        titleVariant: 'titleS',
        subtitle:
          'Access follows the email. When one of these people signs in, the app opens in admin mode for their subunit.',
      }}>
      <View className="px-gutter pb-6 pt-4">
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
          <View className="flex-row gap-2.5">
            <SelectField
              label="Subunit"
              containerClassName="flex-1"
              options={SUBUNIT_OPTIONS}
              value={subunit}
              onChange={setSubunit}
            />
            <SelectField
              label="Position"
              containerClassName="flex-1"
              options={POSITION_OPTIONS}
              value={position}
              onChange={setPosition}
            />
          </View>
          <PermissionList
            permissions={PERMISSIONS}
            selectedIds={permissionIds}
            onChange={setPermissionIds}
          />
          <InfoBanner message={POSITION_POINTS_NOTE} icon={null} />
          <AppButton label="Give access" size="md" />
        </FormSection>

        {TEAM_GROUPS.map((group) => (
          <TeamGroup key={group.hostId} group={group} />
        ))}
      </View>
    </AdminTabScreen>
  );
}
