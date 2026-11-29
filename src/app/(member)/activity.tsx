import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityHistory } from '@/components/activity-history';
import { AppText } from '@/components/app-text';
import { CompactStat } from '@/components/compact-stat';
import { ScoreCard } from '@/components/score-card';
import { Screen } from '@/components/screen';
import { SubunitPointsCard } from '@/components/subunit-points-card';
import {
  ACTIVITY_HISTORY,
  ACTIVITY_STATS,
  ACTIVITY_SUMMARY,
  SUBUNIT_POINTS,
} from '@/data/activity';

/** Screen 09 of the design. The rank tile gets a destination when screen 10 exists. */
export default function ActivityScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      <Screen contentClassName="gap-3 pb-0">
        <View className="mb-1 gap-0.5">
          <AppText variant="titleM" accessibilityRole="header">
            My activity
          </AppText>
          <AppText variant="label" className="font-normal text-muted">
            Season {ACTIVITY_SUMMARY.season} · only verified scans count
          </AppText>
        </View>

        <ScoreCard summary={ACTIVITY_SUMMARY} />

        <View className="flex-row gap-2">
          {ACTIVITY_STATS.map((stat) => (
            <CompactStat key={stat.label} {...stat} />
          ))}
        </View>

        <SubunitPointsCard rows={SUBUNIT_POINTS} />

        <View className="mt-1.5 gap-2">
          <AppText variant="body" accessibilityRole="header" className="font-bold text-ink">
            History
          </AppText>
          <ActivityHistory entries={ACTIVITY_HISTORY} />
        </View>
      </Screen>
      {/* Keeps scrolled content out from under the status bar. */}
      <View
        pointerEvents="none"
        className="absolute start-0 end-0 top-0 bg-background"
        style={{ height: insets.top }}
      />
    </View>
  );
}
