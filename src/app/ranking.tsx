import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { DataState } from '@/components/data-state';
import { RankCard } from '@/components/rank-card';
import { RankingList } from '@/components/ranking-list';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { ScoringRules } from '@/components/scoring-rules';
import { useRanking } from '@/hooks/useRanking';

/** Screen 10 of the design, without the quota and freeze date, which aren't decided. */
export default function RankingScreen() {
  const insets = useSafeAreaInsets();
  const { data, isError, refetch } = useRanking();

  return (
    <View className="flex-1">
      <Screen contentClassName="gap-3">
        <ScreenHeader title="TSYP selection" subtitle="Live ranking" showBack />
        <DataState isLoading={!data} hasFailed={isError} onRetry={() => void refetch()} />
        {data ? <RankCard me={data.me} total={data.total} /> : null}
        <ScoringRules />
        {data ? (
          <View className="mt-1.5 gap-2">
            <AppText variant="body" accessibilityRole="header" className="font-bold text-ink">
              Ranking
            </AppText>
            {data.members.length ? (
              <RankingList members={data.members} />
            ) : (
              <AppText variant="meta">Nobody has points yet this season.</AppText>
            )}
            <AppText variant="meta" className="text-center">
              Every score can be traced back to its check-ins.
            </AppText>
          </View>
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
