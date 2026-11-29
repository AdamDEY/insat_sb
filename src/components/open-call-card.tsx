import { PressableFeedback } from 'heroui-native';
import { ChevronRight, UserPlus } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { OpenCallSummary } from '@/types/feed';

const ICON_SIZE = 22;
const CHEVRON_SIZE = 18;

type OpenCallCardProps = {
  call: OpenCallSummary;
  onPress?: () => void;
};

/** Blue-bordered invitation to apply to an organizing team. */
export function OpenCallCard({ call, onPress }: OpenCallCardProps) {
  const accent = useCSSVariable('--color-accent') as string;

  return (
    <PressableFeedback
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-card border-[1.5px] border-accent bg-surface p-3.5">
      <View className="size-touch items-center justify-center rounded-control bg-brand-tint">
        <UserPlus size={ICON_SIZE} color={accent} />
      </View>
      <View className="flex-1 gap-0.5">
        <AppText variant="overline" className="text-accent">
          Open call · {SUBUNITS[call.hostId].name}
        </AppText>
        <AppText variant="cardTitle" className="font-bold">
          {call.title}
        </AppText>
        <AppText variant="small">{call.meta}</AppText>
      </View>
      <ChevronRight size={CHEVRON_SIZE} color={accent} />
    </PressableFeedback>
  );
}
