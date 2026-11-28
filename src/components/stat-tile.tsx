import { Card } from 'heroui-native';

import { AppText } from '@/components/app-text';

type StatTileProps = {
  label: string;
  value: string;
};

/** One number with the label that explains it. */
export function StatTile({ label, value }: StatTileProps) {
  return (
    <Card
      accessible
      className="flex-1 gap-1 rounded-banner border border-border p-3 shadow-none">
      <AppText variant="small">{label}</AppText>
      <AppText variant="stat" className="text-title-m">
        {value}
      </AppText>
    </Card>
  );
}
