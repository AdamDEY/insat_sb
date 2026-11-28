import { Button, cn } from 'heroui-native';
import { Image, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { FieldLabel } from '@/components/field-label';

const ICON_SIZE = 18;

type UploadZoneProps = {
  /** Visible label above the zone. Omit when the action text says enough. */
  label?: string;
  actionLabel: string;
  icon?: LucideIcon;
  className?: string;
  onPress?: () => void;
};

/** Dashed drop area that opens a picker. */
export function UploadZone({
  label,
  actionLabel,
  icon: Icon = Image,
  className,
  onPress,
}: UploadZoneProps) {
  const iconColor = useCSSVariable('--color-ink-body') as string;

  return (
    <View className="gap-1.5">
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Button
        variant="ghost"
        onPress={onPress}
        className={cn(
          'h-22 gap-2 rounded-control border-[1.5px] border-dashed border-border-input',
          className,
        )}>
        <Icon size={ICON_SIZE} color={iconColor} />
        <Button.Label className="font-ui text-label font-medium text-ink-body">
          {actionLabel}
        </Button.Label>
      </Button>
    </View>
  );
}
