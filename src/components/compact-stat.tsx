import { Card } from 'heroui-native';

import { AppText } from '@/components/app-text';
import type { ActivityStat } from '@/types/activity';

type CompactStatProps = ActivityStat;

/** A small number-over-label tile, narrow enough for four in a row. */
export function CompactStat({ label, value }: CompactStatProps) {
  return (
    <Card
      accessible
      className="flex-1 gap-0.5 rounded-button border border-border px-2 py-2.5 shadow-none">
      <AppText variant="stat">{value}</AppText>
      <AppText variant="nav">{label}</AppText>
    </Card>
  );
}
