import { Avatar, cn } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { EventDetails } from '@/types/event';
import type { SubunitId } from '@/types/subunit';

type TrainerListProps = {
  trainers: NonNullable<EventDetails['trainers']>;
  hostId: SubunitId;
};

/** Who is teaching, with initials in the host's colours. */
export function TrainerList({ trainers, hostId }: TrainerListProps) {
  const host = SUBUNITS[hostId];

  return (
    <View className="gap-2.5">
      {trainers.map((trainer) => (
        <View key={trainer.id} accessible className="flex-row items-center gap-3">
          <Avatar size="sm" alt={trainer.name} className={cn('size-10', host.tintBg)}>
            <Avatar.Fallback>
              <AppText variant="body" className={cn('font-bold', host.onTintText)}>
                {trainer.initials}
              </AppText>
            </Avatar.Fallback>
          </Avatar>
          <View className="flex-1 gap-0.5">
            <AppText variant="body" className="font-semibold text-ink">
              {trainer.name}
            </AppText>
            <AppText variant="small">{trainer.role}</AppText>
          </View>
        </View>
      ))}
    </View>
  );
}
