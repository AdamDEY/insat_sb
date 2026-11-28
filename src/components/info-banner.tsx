import { cn } from 'heroui-native';
import { Info, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';

const ICON_SIZE = 18;

const TONES = {
  info: {
    root: 'border-brand-tint-border bg-brand-tint-soft',
    text: 'text-on-tint',
    icon: '--color-on-tint-icon',
  },
  warning: {
    root: 'border-warning-border bg-warning-bg-soft',
    text: 'text-warning-strong',
    icon: '--color-warning-strong',
  },
} as const;

type InfoBannerProps = {
  message: string;
  tone?: keyof typeof TONES;
  /** Pass `null` for text only. */
  icon?: LucideIcon | null;
};

/** Short explanation with a leading icon, in blue or amber. */
export function InfoBanner({ message, tone = 'info', icon: Icon = Info }: InfoBannerProps) {
  const styles = TONES[tone];
  const iconColor = useCSSVariable(styles.icon) as string;

  return (
    <View className={cn('flex-row gap-2.5 rounded-banner border p-3', styles.root)}>
      {Icon ? <Icon size={ICON_SIZE} color={iconColor} /> : null}
      <AppText variant="meta" className={cn('flex-1', styles.text)}>
        {message}
      </AppText>
    </View>
  );
}
