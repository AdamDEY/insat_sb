import { Chip, cn } from 'heroui-native';
import { View } from 'react-native';

import { STATUSES } from '@/data/statuses';
import type { Status } from '@/types/status';

type StatusPillProps = {
  status: Status;
};

/** Status as a word on its colour. */
export function StatusPill({ status }: StatusPillProps) {
  const { label, bg, text, dot } = STATUSES[status];

  return (
    // A status isn't an action, so the chip ignores touches and lets its row take them.
    <Chip size="sm" pointerEvents="none" className={cn('gap-1.5 self-center px-2 py-1', bg)}>
      {dot ? <View className={cn('size-2 rounded-full', dot)} /> : null}
      <Chip.Label className={cn('font-ui text-caption font-bold', text)}>{label}</Chip.Label>
    </Chip>
  );
}
