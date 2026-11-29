import { cn, Tabs } from 'heroui-native';

type UnderlineTabsProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Scrolling text tabs with an underline on the active one. */
export function UnderlineTabs<T extends string>({
  options,
  value,
  onChange,
}: UnderlineTabsProps<T>) {
  return (
    <Tabs variant="secondary" value={value} onValueChange={(next) => onChange(next as T)}>
      <Tabs.List className="self-stretch">
        <Tabs.ScrollView contentContainerClassName="gap-4.5 px-gutter">
          <Tabs.Indicator />
          {options.map((option) => (
            <Tabs.Trigger key={option.value} value={option.value} className="h-touch px-0">
              <Tabs.Label
                className={cn(
                  'font-ui text-label font-semibold',
                  option.value === value ? 'text-accent' : 'text-muted',
                )}>
                {option.label}
              </Tabs.Label>
            </Tabs.Trigger>
          ))}
        </Tabs.ScrollView>
      </Tabs.List>
    </Tabs>
  );
}
