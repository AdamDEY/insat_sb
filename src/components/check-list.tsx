import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';

const ICON_SIZE = 18;

type CheckListProps = {
  items: readonly string[];
};

/** Lines marked with a green check. */
export function CheckList({ items }: CheckListProps) {
  const iconColor = useCSSVariable('--color-success') as string;

  return (
    <View className="gap-2">
      {items.map((item) => (
        <View key={item} accessible className="flex-row gap-2.5">
          <Check size={ICON_SIZE} strokeWidth={2.5} color={iconColor} />
          <AppText className="flex-1 text-ink-secondary">{item}</AppText>
        </View>
      ))}
    </View>
  );
}
