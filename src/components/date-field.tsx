import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { cn, FieldError, PressableFeedback } from 'heroui-native';
import { Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { FieldLabel } from '@/components/field-label';
import { formatFullDate, parseDate, toIsoDate } from '@/lib/date';

const ICON_SIZE = 18;
const IS_IOS = Platform.OS === 'ios';

type DateFieldProps = {
  label: string;
  /** `YYYY-MM-DD`. Empty shows "Choose". */
  value?: string;
  onChange: (value: string) => void;
  /** Where the picker opens while there's no value. */
  initialDate: Date;
  maximumDate?: Date;
  error?: string;
  triggerClassName?: string;
};

/** Labelled date choice: a wheel under the field on iOS, the system dialog on Android. */
export function DateField({
  label,
  value,
  onChange,
  initialDate,
  maximumDate,
  error,
  triggerClassName,
}: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  // What the iOS wheel shows before "Done" confirms it.
  const [pending, setPending] = useState(initialDate);
  const [iconColor, accentColor] = useCSSVariable(['--color-muted', '--color-accent']) as string[];
  const text = value ? formatFullDate(value) : 'Choose';

  const toggle = () => {
    Keyboard.dismiss();
    setPending(value ? parseDate(value) : initialDate);
    setIsOpen((current) => !current);
  };
  const commit = (date: Date) => {
    onChange(toIsoDate(date));
    setIsOpen(false);
  };

  return (
    <View className="gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <PressableFeedback
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? text : 'not chosen'}`}
        accessibilityState={{ expanded: isOpen }}
        onPress={toggle}
        className={cn(
          'h-input flex-row items-center justify-between gap-2.5 rounded-control border bg-surface px-3',
          error ? 'border-danger' : 'border-border-input',
          triggerClassName,
        )}>
        <AppText variant="cardTitle" className={cn('font-normal', !value && 'text-muted')}>
          {text}
        </AppText>
        <Calendar size={ICON_SIZE} color={iconColor} />
      </PressableFeedback>
      {isOpen ? (
        <View className="gap-2">
          <DateTimePicker
            mode="date"
            display={IS_IOS ? 'spinner' : 'default'}
            value={pending}
            maximumDate={maximumDate}
            accentColor={accentColor}
            themeVariant="light"
            onValueChange={(_event, date) => (IS_IOS ? setPending(date) : commit(date))}
            onDismiss={() => setIsOpen(false)}
          />
          {IS_IOS ? (
            <AppButton label="Done" variant="outline" size="sm" onPress={() => commit(pending)} />
          ) : null}
        </View>
      ) : null}
      {error ? <FieldError isInvalid>{error}</FieldError> : null}
    </View>
  );
}
