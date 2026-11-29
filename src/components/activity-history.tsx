import { cn, ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';

import { AppText } from '@/components/app-text';
import { getPointsInfo } from '@/lib/points';
import type { ActivityEntry } from '@/types/activity';

type ActivityHistoryProps = {
  entries: readonly ActivityEntry[];
};

/** Every change to the score, each with the evidence behind it. */
export function ActivityHistory({ entries }: ActivityHistoryProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {entries.map((entry, index) => {
        const points = getPointsInfo(entry.points);

        return (
          <Fragment key={entry.id}>
            {index > 0 ? <Separator /> : null}
            <ListGroup.Item
              accessible
              accessibilityLabel={`${points.label} points. ${entry.title}. ${entry.detail}`}
              className="gap-3 px-3.5 py-3">
              <ListGroup.ItemPrefix>
                <AppText
                  variant="stat"
                  className={cn('w-11 text-center text-section', points.className)}>
                  {points.label}
                </AppText>
              </ListGroup.ItemPrefix>
              <ListGroup.ItemContent className="gap-0.5">
                <AppText variant="row">{entry.title}</AppText>
                <AppText variant="small" className={cn(entry.isShortfall && 'text-warning')}>
                  {entry.detail}
                </AppText>
              </ListGroup.ItemContent>
            </ListGroup.Item>
          </Fragment>
        );
      })}
    </ListGroup>
  );
}
