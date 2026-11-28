import { Lock } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { FieldLabel } from '@/components/field-label';

const ICON_SIZE = 16;

type LockedFieldProps = {
  label: string;
  value: string;
  helper?: string;
};

/** Read-only value the user can't change, with a lock and the reason. */
export function LockedField({ label, value, helper }: LockedFieldProps) {
  const iconColor = useCSSVariable('--color-muted') as string;

  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}, locked. ${helper ?? ''}`}
      className="gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <View className="h-input flex-row items-center justify-between rounded-control border border-border bg-fill-disabled px-3">
        <AppText variant="lead" className="font-medium text-ink">
          {value}
        </AppText>
        <Lock size={ICON_SIZE} color={iconColor} />
      </View>
      {helper ? (
        <AppText variant="small" className="text-caption font-normal">
          {helper}
        </AppText>
      ) : null}
    </View>
  );
}
