import { ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { StatusPill } from '@/components/status-pill';
import { describeVisit, getPresence } from '@/lib/attendance';
import type { Attendee } from '@/types/attendance';

type AttendeeListProps = {
  attendees: readonly Attendee[];
};

/** Who holds a seat, and where they are. */
export function AttendeeList({ attendees }: AttendeeListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {attendees.map((person, index) => (
        <Fragment key={person.id}>
          {index > 0 ? <Separator /> : null}
          <View accessible className="flex-row items-center gap-3 px-3.5 py-2.5">
            <View className="size-9 items-center justify-center rounded-full bg-brand-tint">
              <AppText variant="meta" className="font-bold text-on-tint">
                {person.initials}
              </AppText>
            </View>
            <View className="flex-1 gap-px">
              <AppText variant="row">{person.name}</AppText>
              <AppText variant="small">{describeVisit(person)}</AppText>
            </View>
            <StatusPill status={getPresence(person)} />
          </View>
        </Fragment>
      ))}
    </ListGroup>
  );
}
