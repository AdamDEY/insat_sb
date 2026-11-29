import { ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { StatusPill } from '@/components/status-pill';
import { getDateParts } from '@/lib/date';
import type { AdminEventRow } from '@/types/admin';

type AdminEventListProps = {
  events: readonly AdminEventRow[];
  onPress?: (id: string) => void;
};

/** Grouped list of a host's events with their publication status. */
export function AdminEventList({ events, onPress }: AdminEventListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {events.map((event, index) => {
        const { month, day } = getDateParts(event.date);

        return (
          <Fragment key={event.id}>
            {index > 0 ? <Separator /> : null}
            <ListGroup.Item
              accessibilityRole="button"
              onPress={() => onPress?.(event.id)}
              className="gap-3 px-3.5 py-3">
              <ListGroup.ItemPrefix>
                <View className="w-11 items-center">
                  <AppText variant="overline">{month}</AppText>
                  <AppText variant="stat">{day}</AppText>
                </View>
              </ListGroup.ItemPrefix>
              <ListGroup.ItemContent className="gap-0.5">
                <AppText variant="body" className="font-semibold leading-5 text-ink">
                  {event.title}
                </AppText>
                <AppText variant="small">{event.detail}</AppText>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                <StatusPill status={event.status} />
              </ListGroup.ItemSuffix>
            </ListGroup.Item>
          </Fragment>
        );
      })}
    </ListGroup>
  );
}
