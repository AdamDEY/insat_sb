import { cn, ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';

import { AppText } from '@/components/app-text';
import { getPointsInfo } from '@/lib/points';
import type { PointsEntry } from '@/types/admin';

type PointsListProps = {
  entries: readonly PointsEntry[];
};

/** Grouped list of awarded points, each with its reason. */
export function PointsList({ entries }: PointsListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {entries.map((entry, index) => {
        const points = getPointsInfo(entry.points);

        return (
          <Fragment key={entry.id}>
            {index > 0 ? <Separator /> : null}
            <ListGroup.Item className="gap-2.5 px-3.5 py-3">
              <ListGroup.ItemContent>
                <AppText variant="label" className="font-normal text-ink">
                  {entry.label}
                </AppText>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                <AppText variant="label" className={cn('font-bold', points.className)}>
                  {entry.isEach ? `${points.label} each` : points.label}
                </AppText>
              </ListGroup.ItemSuffix>
            </ListGroup.Item>
          </Fragment>
        );
      })}
    </ListGroup>
  );
}
