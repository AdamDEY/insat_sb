import { cn } from 'heroui-native';
import { Check, CircleAlert } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import type { ScanMessage } from '@/types/attendance';

const ICON_SIZE = 22;

const TONES = {
  ok: { card: 'bg-scan-ok-bg', badge: 'bg-scan-ok', icon: Check },
  warn: { card: 'bg-scan-warn-bg', badge: 'bg-scan-warn', icon: CircleAlert },
  error: { card: 'bg-scan-err-bg', badge: 'bg-scan-err', icon: CircleAlert },
} as const;

type ScanResultCardProps = {
  message: ScanMessage;
};

/** What the last scan did, in words, with its colour and icon. */
export function ScanResultCard({ message }: ScanResultCardProps) {
  const { card, badge, icon: Icon } = TONES[message.tone];
  const iconColor = useCSSVariable('--color-scan-bg') as string;

  return (
    <View
      accessible
      accessibilityLiveRegion="assertive"
      className={cn('flex-row items-center gap-3 rounded-card p-3.5', card)}>
      <View className={cn('size-10.5 items-center justify-center rounded-full', badge)}>
        <Icon size={ICON_SIZE} strokeWidth={2.75} color={iconColor} />
      </View>
      <View className="flex-1 gap-0.5">
        <AppText variant="row" className="font-bold text-on-navy">
          {message.title}
        </AppText>
        <AppText variant="meta" className="text-scan-body">
          {message.detail}
        </AppText>
      </View>
    </View>
  );
}
