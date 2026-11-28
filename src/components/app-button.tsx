import { Button, cn, type ButtonRootProps } from 'heroui-native';
import type { LucideIcon } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

const ICON_SIZE = 20;

const VARIANTS = {
  primary: { root: 'bg-accent', label: 'text-accent-foreground', icon: '--color-on-navy' },
  onDark: { root: 'bg-on-navy', label: 'text-navy-900', icon: '--color-navy-900' },
  outline: { root: 'border border-border-input bg-surface', label: 'text-ink', icon: '--color-ink' },
  outlineOnDark: { root: 'border border-navy-400 bg-transparent', label: 'text-on-navy', icon: '--color-on-navy' },
  destructive: { root: 'border border-danger-border bg-surface', label: 'text-danger', icon: '--color-danger' },
} as const;

// A flat grey reads as unavailable better than a faded brand colour.
const DISABLED = { root: 'bg-border', label: 'text-muted', icon: '--color-muted' };

const SIZES = {
  lg: 'h-button',
  /** Sticky bottom bars */
  md: 'h-13',
  sm: 'h-touch',
} as const;

type AppButtonProps = Pick<ButtonRootProps, 'onPress' | 'isDisabled' | 'className' | 'testID'> & {
  label: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: LucideIcon;
};

/** HeroUI button in the design's variants and heights. */
export function AppButton({
  label,
  variant = 'primary',
  size = 'lg',
  icon: Icon,
  isDisabled = false,
  className,
  ...props
}: AppButtonProps) {
  const styles = isDisabled ? DISABLED : VARIANTS[variant];
  const iconColor = useCSSVariable(styles.icon) as string;

  return (
    <Button
      variant="ghost"
      isDisabled={isDisabled}
      // HeroUI fades disabled buttons through a utility that class merging can't replace.
      style={isDisabled ? { opacity: 1 } : undefined}
      className={cn('rounded-button px-4', SIZES[size], styles.root, className)}
      {...props}>
      {Icon ? <Icon size={ICON_SIZE} color={iconColor} /> : null}
      <Button.Label className={cn('font-ui text-button font-semibold', styles.label)}>
        {label}
      </Button.Label>
    </Button>
  );
}
