import { cn, RadioGroup } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { getPointsInfo } from '@/lib/points';
import type { PointsRule } from '@/types/points';

type PointsRulePickerProps = {
  groups: readonly { title: string; rules: readonly PointsRule[] }[];
  value: string;
  onChange: (ruleId: string) => void;
};

/** One rule chosen across titled groups, each showing what it is worth. */
export function PointsRulePicker({ groups, value, onChange }: PointsRulePickerProps) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="gap-3.5">
      {groups.map((group) => (
        <View key={group.title} className="gap-1.5">
          <AppText variant="overline" accessibilityRole="header" className="normal-case">
            {group.title}
          </AppText>
          {group.rules.map((rule) => {
            const points = getPointsInfo(rule.points);

            return (
              <RadioGroup.Item
                key={rule.id}
                value={rule.id}
                className={cn(
                  'min-h-13 gap-2.5 rounded-control px-3 py-2',
                  // The thicker border marks the choice without relying on colour.
                  rule.id === value
                    ? 'border-2 border-success bg-success-bg-soft'
                    : 'border border-border bg-surface',
                )}>
                <View className="flex-1">
                  <AppText variant="row">{rule.label}</AppText>
                  <AppText variant="caption" className="font-normal">
                    {rule.unit}
                  </AppText>
                </View>
                <AppText variant="stat" className={cn('text-section', points.className)}>
                  {points.label}
                </AppText>
              </RadioGroup.Item>
            );
          })}
        </View>
      ))}
    </RadioGroup>
  );
}
