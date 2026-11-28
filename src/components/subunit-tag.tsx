import { cn } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

type SubunitTagProps = {
  subunitId: SubunitId;
  /** Shown after the name, e.g. "Workshop". */
  kind?: string;
};

/** Overline tag naming the host, in its colours. */
export function SubunitTag({ subunitId, kind }: SubunitTagProps) {
  const subunit = SUBUNITS[subunitId];

  return (
    <View className={cn('self-start rounded-tag px-2 py-1', subunit.tintBg)}>
      <AppText variant="overline" className={subunit.solidText}>
        {kind ? `${subunit.name} · ${kind}` : subunit.name}
      </AppText>
    </View>
  );
}
