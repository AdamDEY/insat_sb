import { Card } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type BulletCardProps = {
  items: readonly string[];
};

/** Short statements as a bulleted card. */
export function BulletCard({ items }: BulletCardProps) {
  return (
    <Card className="gap-1 rounded-banner border border-border px-3.5 py-3 shadow-none">
      {items.map((item) => (
        <View key={item} accessible accessibilityLabel={item} className="flex-row gap-2">
          <AppText variant="meta" className="text-ink-secondary">
            •
          </AppText>
          <AppText variant="meta" className="flex-1 text-ink-secondary">
            {item}
          </AppText>
        </View>
      ))}
    </Card>
  );
}
