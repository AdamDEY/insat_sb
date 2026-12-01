import { Pressable, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { getPointsInfo } from '@/lib/points';
import type { ActivitySummary } from '@/types/activity';

type ScoreCardProps = {
  summary: ActivitySummary;
  /** Opens the ranking. Without it the rank tile is plain information. */
  onRankPress?: () => void;
};

/** The member's activity score, beside their TSYP position and the way to the ranking. */
export function ScoreCard({ summary, onRankPress }: ScoreCardProps) {
  const { score, scoreThisMonth, rank, rankedMembers } = summary;

  return (
    <View className="flex-row items-end justify-between gap-3 rounded-hero bg-accent p-4.5">
      <View accessible className="flex-1">
        <AppText variant="small" className="font-semibold text-on-navy-secondary">
          Activity score
        </AppText>
        <AppText variant="score" className="mt-0.5 text-on-navy">
          {score}
        </AppText>
        <AppText variant="meta" className="mt-2 text-brand-tint">
          {getPointsInfo(scoreThisMonth).label} this month
        </AppText>
      </View>
      {rank === undefined && !onRankPress ? null : (
        <Pressable
          accessible
          disabled={!onRankPress}
          onPress={onRankPress}
          accessibilityRole={onRankPress ? 'button' : undefined}
          className="items-end rounded-button bg-accent-pressed px-3 py-2.5">
          <AppText variant="nav" className="font-semibold text-on-navy-secondary">
            TSYP ranking
          </AppText>
          <AppText variant="titleM" className="mt-0.5 text-on-navy">
            {rank === undefined ? '–' : `#${rank}`}
          </AppText>
          <AppText variant="nav" className="text-on-navy-secondary">
            {rank === undefined ? 'Not ranked' : `of ${rankedMembers}`}
            {onRankPress ? ' · view' : ''}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}
