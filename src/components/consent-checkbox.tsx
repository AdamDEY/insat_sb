import { Checkbox, ControlField } from 'heroui-native';

import { AppText } from '@/components/app-text';

type ConsentCheckboxProps = {
  label: string;
  isSelected: boolean;
  onSelectedChange: (isSelected: boolean) => void;
};

/** Checkbox with a sentence to agree to. The whole row toggles it. */
export function ConsentCheckbox({ label, isSelected, onSelectedChange }: ConsentCheckboxProps) {
  return (
    <ControlField
      accessibilityLabel={label}
      isSelected={isSelected}
      onSelectedChange={onSelectedChange}
      className="min-h-touch items-start gap-2.5">
      <ControlField.Indicator>
        {/* The field border keeps the empty box visible on white. */}
        <Checkbox className="mt-0.5 size-4.5 rounded-tag border border-border-input" />
      </ControlField.Indicator>
      <AppText variant="meta" className="flex-1 text-ink-body">
        {label}
      </AppText>
    </ControlField>
  );
}
