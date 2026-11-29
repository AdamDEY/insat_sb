import { Separator } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type LabelledDividerProps = {
  label: string;
};

/** Hairline with a short word in the middle, e.g. "or". */
export function LabelledDivider({ label }: LabelledDividerProps) {
  return (
    <View className="flex-row items-center gap-3">
      <Separator className="flex-1" />
      <AppText variant="small">{label}</AppText>
      <Separator className="flex-1" />
    </View>
  );
}
