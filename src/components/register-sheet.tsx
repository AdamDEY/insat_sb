import { BottomSheet, type BottomSheetRef } from 'heroui-native';
import type { Ref } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { FailureBanner } from '@/components/failure-banner';
import { formatShortDate } from '@/lib/events';
import type { EventItem } from '@/types/event';

type RegisterSheetProps = {
  ref: Ref<BottomSheetRef>;
  event: EventItem;
  isBusy: boolean;
  failure?: string;
  onConfirm: () => void;
};

/** Screen 06: confirms a registration, or a place on the waitlist. */
export function RegisterSheet({ ref, event, isBusy, failure, onConfirm }: RegisterSheetProps) {
  const isWaitlist = event.seatsLeft <= 0;
  const label = isWaitlist ? 'Join waitlist' : 'Confirm registration';

  return (
    <BottomSheet ref={ref}>
      <BottomSheet.Content>
        <View className="gap-3 pb-2">
          <BottomSheet.Title className="font-display text-title-s text-ink">
            {isWaitlist ? 'Join the waitlist' : 'Register'}
          </BottomSheet.Title>
          <View className="gap-1">
            <AppText variant="cardTitle">{event.title}</AppText>
            <AppText variant="meta">
              {formatShortDate(event.startsAt)} · {event.time} · {event.location}
            </AppText>
          </View>
          <AppText>
            {isWaitlist
              ? 'The event is full. If someone cancels, the first person waiting gets the seat.'
              : 'Your ticket appears in the Tickets tab. You can cancel until the event starts.'}
          </AppText>
          <FailureBanner message={failure} />
          <AppButton label={isBusy ? 'Saving…' : label} isDisabled={isBusy} onPress={onConfirm} />
        </View>
      </BottomSheet.Content>
    </BottomSheet>
  );
}
