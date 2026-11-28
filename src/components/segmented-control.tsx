import { cn, Tabs } from 'heroui-native';

type SegmentedControlProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Two or three exclusive choices on a subtle track. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as T)}>
      <Tabs.List className="gap-1 self-stretch rounded-control bg-fill-subtle p-1">
        <Tabs.Indicator className="rounded-small" />
        {options.map((option) => (
          <Tabs.Trigger key={option.value} value={option.value} className="h-touch flex-1">
            <Tabs.Label
              className={cn(
                'font-ui text-label font-semibold',
                option.value === value ? 'text-ink' : 'text-muted',
              )}>
              {option.label}
            </Tabs.Label>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
