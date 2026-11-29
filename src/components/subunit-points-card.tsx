import { cn, Card } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitPoints } from '@/types/activity';

type SubunitPointsCardProps = {
  rows: readonly SubunitPoints[];
};

/** Bar per subunit, scaled to the highest one. */
export function SubunitPointsCard({ rows }: SubunitPointsCardProps) {
  const highest = Math.max(...rows.map((row) => row.points), 1);

  return (
    <Card className="gap-3 rounded-card border border-border p-3.5 shadow-none">
      <AppText variant="body" accessibilityRole="header" className="font-bold text-ink">
        Points by subunit
      </AppText>
      <View className="gap-2">
        {rows.map(({ subunitId, points }) => {
          const subunit = SUBUNITS[subunitId];
          // The branch board's own events read as "Branch" here, not as a board.
          const name = subunitId === 'sb' ? 'Branch' : subunit.name;

          return (
            <View
              key={subunitId}
              accessible
              accessibilityLabel={`${name}: ${points} points`}
              className="flex-row items-center gap-2">
              <AppText variant="small" numberOfLines={1} className="w-18 font-semibold text-ink">
                {name}
              </AppText>
              <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-fill-subtle">
                <View
                  className={cn('h-full rounded-full', subunit.solidBg)}
                  style={{ width: `${(points / highest) * 100}%` }}
                />
              </View>
              <AppText variant="small" className="w-8 text-end font-semibold text-ink">
                {points}
              </AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
