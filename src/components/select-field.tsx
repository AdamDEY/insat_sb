import { cn, FieldError, Select } from 'heroui-native';
import { View } from 'react-native';

import { FieldLabel } from '@/components/field-label';
import type { Option } from '@/types/event-form';

type SelectFieldProps = {
  label: string;
  options: readonly Option[];
  /** Leave empty to show "Choose" until the person picks. */
  value?: Option;
  onChange: (value: Option) => void;
  /** Applies to the wrapper, e.g. `flex-1` for side-by-side fields. */
  containerClassName?: string;
  /** Overrides the trigger, e.g. a taller control. */
  triggerClassName?: string;
  error?: string;
};

/** Labelled single choice from a short list. */
export function SelectField({
  label,
  options,
  value,
  onChange,
  containerClassName,
  triggerClassName,
  error,
}: SelectFieldProps) {
  return (
    <View className={cn('gap-1.5', containerClassName)}>
      <FieldLabel>{label}</FieldLabel>
      <Select
        value={value}
        onValueChange={(next) => {
          if (next && !Array.isArray(next)) {
            onChange({ value: next.value, label: next.label });
          }
        }}>
        <Select.Trigger
          accessibilityLabel={`${label}: ${value?.label ?? 'not chosen'}`}
          className={cn(
            'h-input rounded-control border border-border-input bg-surface px-3 py-0 shadow-none',
            error && 'border-danger',
            triggerClassName,
          )}>
          <Select.Value
            placeholder="Choose"
            numberOfLines={1}
            className={cn('flex-1 font-ui text-card-title', value ? 'text-ink' : 'text-muted')}
          />
          <Select.TriggerIndicator />
        </Select.Trigger>
        <Select.Portal>
          <Select.Overlay />
          <Select.Content
            presentation="popover"
            width="trigger"
            className="rounded-card border border-border">
            {options.map((option) => (
              <Select.Item key={option.value} value={option.value} label={option.label}>
                <Select.ItemLabel className="font-ui text-card-title font-medium text-ink" />
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Portal>
      </Select>
      {error ? <FieldError isInvalid>{error}</FieldError> : null}
    </View>
  );
}
