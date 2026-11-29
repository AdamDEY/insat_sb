import { cn, ControlField } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { StatusPill } from '@/components/status-pill';
import { APPLICATION_STATUS_PILLS } from '@/lib/calls';
import type { CallPosition, MyApplication } from '@/types/call';

type PositionPickerProps = {
  positions: readonly CallPosition[];
  applications: readonly MyApplication[];
  selectedIds: readonly string[];
  onChange: (selectedIds: string[]) => void;
  isDisabled?: boolean;
};

/** The positions of a call. Several can be chosen; ones already applied to show their status. */
export function PositionPicker({
  positions,
  applications,
  selectedIds,
  onChange,
  isDisabled = false,
}: PositionPickerProps) {
  return (
    <View className="gap-2">
      {positions.map((position) => {
        const applied = applications.find((item) => item.positionId === position.id);
        const isSelected = selectedIds.includes(position.id);
        const seats = `${position.seats} ${position.seats === 1 ? 'seat' : 'seats'}`;

        if (applied) {
          return (
            <View
              key={position.id}
              accessible
              className="min-h-touch flex-row items-center justify-between gap-3 rounded-card border border-border bg-surface p-3.5">
              <View className="flex-1">
                <AppText variant="row">{position.title}</AppText>
                <AppText variant="small">{seats} · applied</AppText>
              </View>
              <StatusPill status={APPLICATION_STATUS_PILLS[applied.status]} />
            </View>
          );
        }

        return (
          <ControlField
            key={position.id}
            isDisabled={isDisabled}
            isSelected={isSelected}
            onSelectedChange={(value) =>
              onChange(
                value
                  ? [...selectedIds, position.id]
                  : selectedIds.filter((id) => id !== position.id),
              )
            }
            className={cn(
              'min-h-touch gap-3 rounded-card border p-3.5',
              isSelected ? 'border-accent bg-brand-tint-soft' : 'border-border bg-surface',
            )}>
            <View className="flex-1">
              <AppText variant="row">{position.title}</AppText>
              <AppText variant="small">{seats}</AppText>
            </View>
            <ControlField.Indicator variant="checkbox" />
          </ControlField>
        );
      })}
    </View>
  );
}
