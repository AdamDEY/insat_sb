import { cn, PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ProgressBar } from '@/components/progress-bar';
import { SUBUNITS } from '@/data/subunits';
import type { FeaturedEvent } from '@/types/feed';

type FeaturedEventCardProps = {
  event: FeaturedEvent;
  onPress?: () => void;
};

/** Navy hero for the promoted event, with its ring decoration and fill level. */
export function FeaturedEventCard({ event, onPress }: FeaturedEventCardProps) {
  const host = SUBUNITS[event.hostId];
  const spots = `${event.spotsTaken} / ${event.spots} spots taken`;

  return (
    <PressableFeedback
      accessibilityRole="button"
      onPress={onPress}
      className="overflow-hidden rounded-hero bg-navy-900 p-4.5">
      <View
        pointerEvents="none"
        className="absolute -end-7.5 -top-7.5 size-35 rounded-full border-[18px] border-accent opacity-55"
      />
      <View className="flex-row flex-wrap gap-1.5">
        <View className={cn('rounded-tag px-2.5 py-1', host.solidBg)}>
          <AppText variant="overline" className="text-nav text-on-navy">
            Hosted by {host.name}
          </AppText>
        </View>
        <View className="rounded-tag bg-navy-600 px-2.5 py-1">
          <AppText variant="overline" className="text-nav text-on-navy-secondary">
            {event.kindLabel}
          </AppText>
        </View>
      </View>
      <AppText variant="titleS" className="mt-3.5 text-on-navy">
        {event.title}
      </AppText>
      <AppText variant="label" className="mt-1.5 font-normal text-on-navy-body">
        {event.meta}
      </AppText>
      <View className="mt-3.5">
        <ProgressBar value={event.spotsTaken / event.spots} tone="dark" accessibilityLabel={spots} />
      </View>
      <View className="mt-2 flex-row justify-between gap-3">
        <AppText variant="small" className="text-on-navy-secondary">
          {spots}
        </AppText>
        <AppText variant="small" className="text-on-navy-secondary">
          {event.closes}
        </AppText>
      </View>
    </PressableFeedback>
  );
}
