import { cn, TagGroup } from 'heroui-native';
import { Check } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

const CHECK_SIZE = 14;
// The chips are 40px tall; this brings the touch target to 44.
const HIT_SLOP = 2;

type SubunitToggleGroupProps = {
  accessibilityLabel: string;
  subunitIds: readonly SubunitId[];
  selected: readonly SubunitId[];
  onChange: (selected: SubunitId[]) => void;
};

/** Multi-select subunit pills: name in the subunit colour, filled with a check when on. */
export function SubunitToggleGroup({
  accessibilityLabel,
  subunitIds,
  selected,
  onChange,
}: SubunitToggleGroupProps) {
  const checkColor = useCSSVariable('--color-on-navy') as string;

  return (
    <TagGroup
      accessibilityLabel={accessibilityLabel}
      selectionMode="multiple"
      selectedKeys={selected}
      onSelectionChange={(keys) => onChange([...keys] as SubunitId[])}>
      <TagGroup.List className="gap-2">
        {subunitIds.map((id) => {
          const subunit = SUBUNITS[id];
          const isSelected = selected.includes(id);

          return (
            <TagGroup.Item
              key={id}
              id={id}
              hitSlop={HIT_SLOP}
              className={cn(
                'h-10 flex-row items-center gap-1.5 rounded-full border px-3.5',
                isSelected
                  ? cn('border-transparent', subunit.solidBg)
                  : 'border-border-input bg-surface',
              )}>
              {isSelected ? <Check size={CHECK_SIZE} strokeWidth={3} color={checkColor} /> : null}
              <TagGroup.ItemLabel
                className={cn(
                  'font-ui text-body font-semibold',
                  isSelected ? 'text-on-navy' : subunit.solidText,
                )}>
                {subunit.name}
              </TagGroup.ItemLabel>
            </TagGroup.Item>
          );
        })}
      </TagGroup.List>
    </TagGroup>
  );
}
