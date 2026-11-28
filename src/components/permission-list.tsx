import { ControlField } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Permission } from '@/types/team';

type PermissionListProps = {
  permissions: readonly Permission[];
  selectedIds: readonly string[];
  onChange: (selectedIds: string[]) => void;
};

/** What an admin may do, one checkbox per permission. */
export function PermissionList({ permissions, selectedIds, onChange }: PermissionListProps) {
  return (
    <View>
      {permissions.map((permission) => (
        <ControlField
          key={permission.id}
          isDisabled={permission.isBoardOnly}
          isSelected={selectedIds.includes(permission.id)}
          onSelectedChange={(value) =>
            onChange(
              value
                ? [...selectedIds, permission.id]
                : selectedIds.filter((id) => id !== permission.id),
            )
          }
          className="min-h-touch gap-2.5 py-1">
          <ControlField.Indicator variant="checkbox" />
          <View className="flex-1">
            <AppText variant="row" className={permission.isBoardOnly ? 'text-muted' : undefined}>
              {permission.label}
            </AppText>
            <AppText variant="caption" className="font-normal">
              {permission.detail}
            </AppText>
          </View>
        </ControlField>
      ))}
    </View>
  );
}
