import { ScanLine } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';

const ICON_SIZE = 20;

type ScoreNoteProps = {
  title: string;
  body: string;
};

/** How attending counts toward the member's score. */
export function ScoreNote({ title, body }: ScoreNoteProps) {
  const iconColor = useCSSVariable('--color-on-navy') as string;

  return (
    <View className="flex-row gap-3 rounded-banner border border-brand-tint-border bg-brand-tint-soft p-3.5">
      <View className="size-10 items-center justify-center rounded-control bg-accent">
        <ScanLine size={ICON_SIZE} color={iconColor} />
      </View>
      <View className="flex-1 gap-1">
        <AppText variant="body" className="font-bold text-on-tint-strong">
          {title}
        </AppText>
        <AppText variant="meta" className="text-on-tint">
          {body}
        </AppText>
      </View>
    </View>
  );
}
