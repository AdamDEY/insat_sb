import { cn, PressableFeedback } from 'heroui-native';
import { Check } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

const CHECK_SIZE = 14;
// The chip is 36px tall; this brings the touch target to 44.
const HIT_SLOP = 4;

type FilterChipProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  /** Active colour. Omit for "All", which uses ink. */
  subunitId?: SubunitId;
  /** Multi-select chips also show a check when active. */
  showCheck?: boolean;
};

/** Toggle chip for subunit filters and multi-select choices. */
export function FilterChip({
  label,
  isSelected,
  onPress,
  subunitId,
  showCheck = false,
}: FilterChipProps) {
  const checkColor = useCSSVariable('--color-on-navy') as string;
  const activeBg = subunitId ? SUBUNITS[subunitId].solidBg : 'bg-ink';

  return (
    <PressableFeedback
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      hitSlop={HIT_SLOP}
      onPress={onPress}
      className={cn(
        'h-chip flex-row items-center gap-1.5 rounded-full border px-3.5',
        isSelected ? cn('border-transparent', activeBg) : 'border-border bg-surface',
      )}>
      {showCheck && isSelected ? (
        <Check size={CHECK_SIZE} strokeWidth={3} color={checkColor} />
      ) : null}
      <AppText variant="label" className={cn(isSelected && 'text-on-navy')}>
        {label}
      </AppText>
    </PressableFeedback>
  );
}
