import { cn } from 'heroui-native';
import { ArrowRight } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

const ICON_SIZE = 20;

const ROWS: readonly (readonly SubunitId[])[] = [
  ['cs', 'ras', 'ias', 'pes'],
  ['aess', 'sight', 'embs', 'wie'],
];

/** The eight subunits as colour tiles, over the branch that joins them. */
export function SubunitMosaic() {
  const iconColor = useCSSVariable('--color-on-navy') as string;

  return (
    <View className="gap-2">
      {ROWS.map((row) => (
        <View key={row.join()} className="flex-row gap-2">
          {row.map((id) => (
            <View
              key={id}
              className={cn('h-16 flex-1 justify-end rounded-button p-2', SUBUNITS[id].solidBg)}>
              <AppText variant="small" numberOfLines={1} className="font-bold text-on-navy">
                {SUBUNITS[id].name}
              </AppText>
            </View>
          ))}
        </View>
      ))}
      <View
        className={cn(
          'h-14 flex-row items-center justify-between gap-3 rounded-button px-4',
          SUBUNITS.sb.solidBg,
        )}>
        <AppText className="font-semibold text-on-navy">SB Board · one branch</AppText>
        <ArrowRight size={ICON_SIZE} color={iconColor} />
      </View>
    </View>
  );
}
