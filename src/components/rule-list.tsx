import { cn, ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';

import { AppText } from '@/components/app-text';
import { getPointsInfo } from '@/lib/points';
import type { PointsRule } from '@/types/points';

type RuleListProps = {
  rules: readonly PointsRule[];
};

/** Read-only rulebook rows: what counts, its condition and its value. */
export function RuleList({ rules }: RuleListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-banner border border-border p-0 shadow-none">
      {rules.map((rule, index) => {
        const points = getPointsInfo(rule.points);

        return (
          <Fragment key={rule.id}>
            {index > 0 ? <Separator /> : null}
            <ListGroup.Item disabled className="gap-2.5 px-3.5 py-2.5">
              <ListGroup.ItemContent>
                <AppText variant="row">{rule.label}</AppText>
                <AppText variant="caption" className="font-normal">
                  {rule.detail ?? rule.unit}
                </AppText>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                <AppText variant="stat" className={cn('text-section', points.className)}>
                  {points.label}
                </AppText>
              </ListGroup.ItemSuffix>
            </ListGroup.Item>
          </Fragment>
        );
      })}
    </ListGroup>
  );
}
