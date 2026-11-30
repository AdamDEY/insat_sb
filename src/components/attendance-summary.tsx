import { cn } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type AttendanceSummaryProps = {
  registered: number;
  inRoom: number;
  left: number;
  notArrived: number;
};

/** The four attendance figures, with a bar splitting the registered between the last three. */
export function AttendanceSummary({ registered, inRoom, left, notArrived }: AttendanceSummaryProps) {
  const figures = [
    { label: 'Registered', value: registered, text: 'text-ink' },
    { label: 'In the room', value: inRoom, text: 'text-success', bar: 'bg-success' },
    { label: 'Left', value: left, text: 'text-on-tint-icon', bar: 'bg-on-tint-icon' },
    { label: 'Not arrived', value: notArrived, text: 'text-warning', bar: 'bg-warning' },
  ];

  return (
    <View className="gap-3 rounded-card border border-border bg-surface p-3.5">
      <View className="flex-row gap-1.5">
        {figures.map((figure) => (
          <View key={figure.label} accessible className="flex-1">
            <AppText variant="stat" className={figure.text}>
              {figure.value}
            </AppText>
            <AppText variant="nav">{figure.label}</AppText>
          </View>
        ))}
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-2.5 flex-row gap-0.5 overflow-hidden rounded-full bg-fill-subtle">
        {figures.map((figure) =>
          figure.bar && figure.value > 0 ? (
            <View key={figure.label} className={cn(figure.bar)} style={{ flex: figure.value }} />
          ) : null,
        )}
      </View>
    </View>
  );
}
