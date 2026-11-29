import { Card } from 'heroui-native';
import { Award } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { SubunitTag } from '@/components/subunit-tag';
import type { Achievement } from '@/types/feed';

const ICON_SIZE = 24;

type AchievementCardProps = {
  achievement: Achievement;
};

/** A subunit's win, in the same shell as an event card. */
export function AchievementCard({ achievement }: AchievementCardProps) {
  const iconColor = useCSSVariable('--color-warning-strong') as string;

  return (
    <Card className="flex-row items-center gap-3 rounded-card border border-border p-3.5 shadow-none">
      <View className="size-13 items-center justify-center rounded-button bg-warning-bg">
        <Award size={ICON_SIZE} color={iconColor} />
      </View>
      <View className="flex-1 gap-1">
        <SubunitTag subunitId={achievement.hostId} kind="Achievement" />
        <AppText variant="body" className="font-semibold leading-5 text-ink">
          {achievement.title}
        </AppText>
        <AppText variant="small">{achievement.meta}</AppText>
      </View>
    </Card>
  );
}
