import { Button, cn } from 'heroui-native';
import type { LucideIcon } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

const ICON_SIZE = 20;

type QuickActionProps = {
  label: string;
  icon: LucideIcon;
  isPrimary?: boolean;
  onPress?: () => void;
};

/** Square shortcut on the navy admin header. */
export function QuickAction({ label, icon: Icon, isPrimary = false, onPress }: QuickActionProps) {
  const iconColor = useCSSVariable('--color-on-navy') as string;

  return (
    <Button
      variant="ghost"
      onPress={onPress}
      className={cn(
        'h-18.5 flex-1 flex-col gap-1.5 rounded-button px-1',
        isPrimary ? 'bg-accent' : 'bg-navy-700',
      )}>
      <Icon size={ICON_SIZE} color={iconColor} />
      <Button.Label numberOfLines={1} className="font-ui text-meta font-semibold text-on-navy">
        {label}
      </Button.Label>
    </Button>
  );
}
