import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';

const ICON_SIZE = 18;

type InfoTileProps = {
  icon: LucideIcon;
  title: string;
  detail?: string;
};

/** One fact about an event, such as when or where. */
export function InfoTile({ icon: Icon, title, detail }: InfoTileProps) {
  const accent = useCSSVariable('--color-accent') as string;

  return (
    <View accessible className="flex-1 flex-row gap-2.5 rounded-button bg-background p-3">
      <Icon size={ICON_SIZE} color={accent} />
      <View className="flex-1 gap-0.5">
        <AppText variant="label" className="text-ink">
          {title}
        </AppText>
        {detail ? <AppText variant="small">{detail}</AppText> : null}
      </View>
    </View>
  );
}
