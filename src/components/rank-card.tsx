import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Ranking } from '@/types/ranking';

type RankCardProps = Pick<Ranking, 'me' | 'total'>;

/** The member's own place, on navy. */
export function RankCard({ me, total }: RankCardProps) {
  return (
    <View accessible className="gap-1 rounded-hero bg-navy-900 p-4">
      <AppText variant="small" className="font-semibold text-on-navy-muted">
        Your position
      </AppText>
      {me ? (
        <>
          <View className="flex-row items-baseline gap-1.5">
            <AppText variant="rank" className="text-on-navy">
              #{me.place}
            </AppText>
            <AppText variant="lead" className="text-on-navy-muted">
              of {total}
            </AppText>
          </View>
          <AppText variant="small" className="mt-1 text-on-navy-secondary">
            {me.score} pts
          </AppText>
        </>
      ) : (
        <>
          <AppText variant="titleS" className="text-on-navy">
            Not ranked yet
          </AppText>
          <AppText variant="small" className="mt-1 text-on-navy-secondary">
            You appear here once your score is above zero.
          </AppText>
        </>
      )}
    </View>
  );
}
