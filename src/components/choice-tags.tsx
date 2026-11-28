import { cn, TagGroup } from 'heroui-native';
import { View } from 'react-native';

import { FieldLabel } from '@/components/field-label';

// Tags are 34–40px tall; this brings the touch target to 44.
const HIT_SLOP = 5;

type ChoiceTagsProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  /** Single choice shows equal-width blue tiles; multiple shows wrapping ink pills. */
  selectionMode: 'single' | 'multiple';
};

/** Labelled set of toggle tags. */
export function ChoiceTags<T extends string>({
  label,
  options,
  selected,
  onChange,
  selectionMode,
}: ChoiceTagsProps<T>) {
  const isSingle = selectionMode === 'single';

  return (
    <View className="gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <TagGroup
        accessibilityLabel={label}
        selectionMode={selectionMode}
        selectedKeys={selected}
        onSelectionChange={(keys) => {
          // A single choice can't be cleared by pressing it again.
          if (!isSingle || keys.size > 0) {
            onChange([...keys] as T[]);
          }
        }}>
        <TagGroup.List className="gap-1.5">
          {options.map((option) => {
            const isSelected = selected.includes(option.value);

            return (
              <TagGroup.Item
                key={option.value}
                id={option.value}
                hitSlop={HIT_SLOP}
                className={cn(
                  'justify-center border',
                  isSingle ? 'h-10 flex-1 rounded-small px-1' : 'h-8.5 rounded-full px-3',
                  isSelected
                    ? isSingle
                      ? 'border-accent bg-accent'
                      : 'border-ink bg-ink'
                    : 'border-border-input bg-surface',
                )}>
                <TagGroup.ItemLabel
                  numberOfLines={1}
                  className={cn(
                    'font-ui text-meta font-semibold',
                    isSelected ? 'text-on-navy' : 'text-ink-secondary',
                  )}>
                  {option.label}
                </TagGroup.ItemLabel>
              </TagGroup.Item>
            );
          })}
        </TagGroup.List>
      </TagGroup>
    </View>
  );
}
