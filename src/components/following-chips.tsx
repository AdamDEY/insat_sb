import { Chip, cn, PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

// The chips are 32px tall; this brings the touch target to 44.
const HIT_SLOP = 6;

type FollowingChipsProps = {
  subunitIds: readonly SubunitId[];
  onEditPress?: () => void;
};

/** The subunits a member follows, then a way to change them. */
export function FollowingChips({ subunitIds, onEditPress }: FollowingChipsProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {subunitIds.map((id) => (
        <Chip
          key={id}
          pointerEvents="none"
          className={cn('h-8 justify-center rounded-full px-3', SUBUNITS[id].solidBg)}>
          <Chip.Label className="font-ui text-label font-semibold text-on-navy">
            {SUBUNITS[id].name}
          </Chip.Label>
        </Chip>
      ))}
      <PressableFeedback
        accessibilityRole="button"
        accessibilityLabel="Edit followed subunits"
        hitSlop={HIT_SLOP}
        onPress={onEditPress}
        className="h-8 justify-center rounded-full border border-dashed border-icon-muted px-3">
        <AppText variant="label" className="text-ink-body">
          + Edit
        </AppText>
      </PressableFeedback>
    </View>
  );
}
