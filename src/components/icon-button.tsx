import { Button, cn, type ButtonRootProps } from 'heroui-native';
import type { LucideIcon } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

const ICON_SIZE = 20;

type IconButtonProps = Pick<ButtonRootProps, 'onPress' | 'isDisabled' | 'className' | 'testID'> & {
  accessibilityLabel: string;
  icon: LucideIcon;
  tone?: 'light' | 'dark';
};

/** 44px square icon button, used for back and header actions. */
export function IconButton({ icon: Icon, tone = 'light', className, ...props }: IconButtonProps) {
  const color = useCSSVariable(tone === 'dark' ? '--color-on-navy' : '--color-ink') as string;

  return (
    <Button
      isIconOnly
      variant="ghost"
      className={cn(
        'size-touch rounded-control',
        tone === 'dark' ? 'bg-navy-700' : 'border border-border bg-surface',
        className,
      )}
      {...props}>
      <Icon size={ICON_SIZE} color={color} />
    </Button>
  );
}
