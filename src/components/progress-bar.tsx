import { cn } from 'heroui-native';
import { View } from 'react-native';

type ProgressBarProps = {
  /** 0 to 1 */
  value: number;
  accessibilityLabel: string;
  tone?: 'light' | 'dark';
};

/** Thin progress track. Pair it with text: the bar alone doesn't give the number. */
export function ProgressBar({ value, accessibilityLabel, tone = 'light' }: ProgressBarProps) {
  const percent = Math.round(Math.min(Math.max(value, 0), 1) * 100);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className={cn(
        'h-1.5 overflow-hidden rounded-bar',
        tone === 'dark' ? 'bg-navy-600' : 'bg-border',
      )}>
      <View
        className={cn('h-full rounded-bar', tone === 'dark' ? 'bg-sky' : 'bg-accent')}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
