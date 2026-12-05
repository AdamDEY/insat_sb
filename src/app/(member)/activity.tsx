import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityHistory } from '@/components/activity-history';
import { AppText } from '@/components/app-text';
import { CompactStat } from '@/components/compact-stat';
import { DataState } from '@/components/data-state';
import { ScoreCard } from '@/components/score-card';
import { Screen } from '@/components/screen';
import { SubunitPointsCard } from '@/components/subunit-points-card';
import { useMyPoints } from '@/hooks/useMyPoints';
import { useRanking } from '@/hooks/useRanking';
import { toActivity } from '@/lib/activity';

/** Screen 09 of the design. */
export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const { data, isError, refetch } = useMyPoints();
  const { data: ranking } = useRanking();
  // Worked out on each render, so the season and month follow the clock.
  const activity = data ? toActivity(data) : undefined;

  return (
    <View className="flex-1">
      <Screen contentClassName="gap-3 pb-0">
        <View className="mb-1 gap-0.5">
          <AppText variant="titleM" accessibilityRole="header">
            My activity
          </AppText>
          <AppText variant="label" className="font-normal text-muted">
            {activity ? `Season ${activity.summary.season} · attendance` : 'Attendance'} comes from
            verified scans
          </AppText>
        </View>

        <DataState isLoading={!activity} hasFailed={isError} onRetry={() => void refetch()} />

        {activity ? (
          <>
            <ScoreCard
              summary={{
                ...activity.summary,
                rank: ranking?.me?.place,
                rankedMembers: ranking?.total,
              }}
              onRankPress={() => router.push('/ranking')}
            />

            <View className="flex-row gap-2">
              {activity.stats.map((stat) => (
                <CompactStat key={stat.label} {...stat} />
              ))}
            </View>

            {activity.subunits.length ? <SubunitPointsCard rows={activity.subunits} /> : null}

            <View className="mt-1.5 gap-2">
              <AppText variant="body" accessibilityRole="header" className="font-bold text-ink">
                History
              </AppText>
              {activity.history.length ? (
                <ActivityHistory entries={activity.history} />
              ) : (
                <AppText variant="meta">
                  Nothing yet. Events count once their scanning has closed.
                </AppText>
              )}
            </View>
          </>
        ) : null}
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
