import { cn } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { POINTS_RULES, POINTS_SOURCE_LABELS } from '@/data/points-rules';
import { getPointsInfo } from '@/lib/points';
import type { PointsSource } from '@/types/points';

const SOURCES: readonly PointsSource[] = ['attendance', 'contribution', 'position'];

/** What earns points, and how ties are settled. */
export function ScoringRules() {
  return (
    <View className="gap-3 rounded-card border border-border bg-surface p-3.5">
      <View className="flex-row items-baseline justify-between gap-3">
        <AppText variant="body" accessibilityRole="header" className="flex-1 font-bold text-ink">
          How the score is calculated
        </AppText>
        <AppText variant="caption" className="font-normal">
          Set by SB board
        </AppText>
      </View>
      {SOURCES.map((source) => (
        <View key={source} className="gap-1.5">
          <AppText variant="overline">{POINTS_SOURCE_LABELS[source]}</AppText>
          {POINTS_RULES.filter((rule) => rule.source === source).map((rule) => {
            const points = getPointsInfo(rule.points);

            return (
              <View key={rule.id} accessible className="flex-row justify-between gap-2">
                <AppText variant="meta" className="flex-1 text-ink">
                  {rule.label}
                  {source === 'attendance' && rule.detail ? `, ${rule.detail}` : ''}
                </AppText>
                <AppText variant="meta" className={cn('font-bold', points.className)}>
                  {points.label}
                </AppText>
              </View>
            );
          })}
        </View>
      ))}
      <AppText variant="small" className="border-t border-border pt-2.5">
        Ties: hours in the room, then show-up rate. Every contribution shows who added it, and
        the member sees it the same day.
      </AppText>
    </View>
  );
}
