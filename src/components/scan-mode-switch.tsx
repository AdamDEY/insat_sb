import { cn, Tabs } from 'heroui-native';
import { LogIn, LogOut } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import type { ScanDirection } from '@/types/attendance';

const ICON_SIZE = 16;

const MODES = [
  { value: 'in', label: 'Check-in', icon: LogIn, accent: 'bg-scan-in' },
  { value: 'out', label: 'Check-out', icon: LogOut, accent: 'bg-scan-out' },
] as const;

type ScanModeSwitchProps = {
  value: ScanDirection;
  onChange: (value: ScanDirection) => void;
};

/** Check-in or check-out, with the thumb in the mode's colour. */
export function ScanModeSwitch({ value, onChange }: ScanModeSwitchProps) {
  const active = useCSSVariable('--color-scan-bg') as string;
  const idle = useCSSVariable('--color-scan-body') as string;
  const accent = MODES.find((mode) => mode.value === value)?.accent;

  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as ScanDirection)}>
      <Tabs.List className="gap-1 self-stretch rounded-button bg-scan-surface p-1">
        <Tabs.Indicator className={cn('rounded-small', accent)} />
        {MODES.map(({ value: mode, label, icon: Icon }) => (
          <Tabs.Trigger key={mode} value={mode} className="h-touch flex-1 gap-1.5">
            <Icon size={ICON_SIZE} color={mode === value ? active : idle} />
            <Tabs.Label
              className={cn(
                'font-ui text-body font-bold',
                mode === value ? 'text-scan-bg' : 'text-scan-body',
              )}>
              {label}
            </Tabs.Label>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
