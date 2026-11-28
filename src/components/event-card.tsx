import { cn, PressableFeedback } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { DateBlock } from '@/components/date-block';
import { SubunitTag } from '@/components/subunit-tag';
import { getSeatsInfo } from '@/lib/seats';
import type { EventSummary } from '@/types/event';

type EventCardProps = {
  event: EventSummary;
  onPress?: () => void;
};

/** Event row in the feed: date, host, title, meta and seats. */
export function EventCard({ event, onPress }: EventCardProps) {
  const seats = getSeatsInfo(event.seatsLeft);

  return (
    <PressableFeedback
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-start gap-3.5 rounded-card border border-border bg-surface p-3.5">
      <DateBlock date={event.startsAt} />
      <View className="flex-1 gap-1">
        <SubunitTag subunitId={event.hostId} kind={event.kind} />
        <AppText variant="cardTitle">{event.title}</AppText>
        <AppText variant="meta">{event.meta}</AppText>
        <AppText variant="small" className={cn('font-semibold', seats.className)}>
          {seats.label}
        </AppText>
      </View>
    </PressableFeedback>
  );
}
