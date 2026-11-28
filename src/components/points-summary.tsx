import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type PointsSummaryProps = {
  title: string;
  rows: readonly { label: string; value: string }[];
  note: string;
};

/** Blue card explaining where an event's points come from. */
export function PointsSummary({ title, rows, note }: PointsSummaryProps) {
  return (
    <View className="gap-2.5 rounded-card border border-brand-tint-border bg-brand-tint-soft p-3.5">
      <AppText variant="body" accessibilityRole="header" className="font-bold text-on-tint-strong">
        {title}
      </AppText>
      {rows.map((row) => (
        <View key={row.label} accessible className="flex-row justify-between gap-3">
          <AppText variant="row" className="flex-1 font-normal text-on-tint">
            {row.label}
          </AppText>
          <AppText variant="row" className="font-bold text-on-tint-strong">
            {row.value}
          </AppText>
        </View>
      ))}
      <AppText variant="small" className="text-on-tint">
        {note}
      </AppText>
    </View>
  );
}
