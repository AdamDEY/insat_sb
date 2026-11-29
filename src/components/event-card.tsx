import { cn, PressableFeedback } from 'heroui-native';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { DateBlock } from '@/components/date-block';
import { SubunitTag } from '@/components/subunit-tag';
import { getDateParts } from '@/lib/date';
import { getSeatsInfo } from '@/lib/seats';
import type { EventSummary } from '@/types/event';

const CHECK_SIZE = 13;

type EventCardProps = {
  event: EventSummary;
  onPress?: () => void;
};

/** Event row in the feed: date, host, title, meta and seats. */
export function EventCard({ event, onPress }: EventCardProps) {
  const seats = getSeatsInfo(event.seatsLeft, event.hasWaitlist);
  const checkColor = useCSSVariable('--color-success') as string;

  return (
    <PressableFeedback
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row gap-3.5 rounded-card border border-border bg-surface p-3.5">
      <DateBlock date={event.startsAt} />
      <View className="flex-1 gap-1">
        <View className="flex-row items-center justify-between gap-2">
          <SubunitTag subunitId={event.hostId} kind={event.kind} />
          {event.isRegistered ? (
            <View className="flex-row items-center gap-1">
              <Check size={CHECK_SIZE} strokeWidth={3} color={checkColor} />
              <AppText variant="nav" className="font-bold text-success">
                Registered
              </AppText>
            </View>
          ) : null}
          {event.isWaitlisted ? (
            <AppText variant="nav" className="font-bold text-warning">
              On waitlist
            </AppText>
          ) : null}
        </View>
        <AppText variant="cardTitle">{event.title}</AppText>
        <AppText variant="meta">
          {getDateParts(event.startsAt).weekday} · {event.time} · {event.location}
        </AppText>
        <AppText variant="small" className={cn('font-semibold', seats.className)}>
          {seats.label}
        </AppText>
      </View>
    </PressableFeedback>
  );
}
