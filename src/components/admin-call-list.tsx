import { ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';

import { AppText } from '@/components/app-text';
import { StatusPill } from '@/components/status-pill';
import { SUBUNITS } from '@/data/subunits';
import { getCallMeta, isCallOpen } from '@/lib/calls';
import type { OpenCall } from '@/types/call';

type AdminCallListProps = {
  calls: readonly OpenCall[];
  onPress: (id: string) => void;
};

/** Grouped list of open calls, each leading to its applicants. */
export function AdminCallList({ calls, onPress }: AdminCallListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {calls.map((call, index) => (
        <Fragment key={call.id}>
          {index > 0 ? <Separator /> : null}
          <ListGroup.Item
            accessibilityRole="button"
            onPress={() => onPress(call.id)}
            className="gap-3 px-3.5 py-3">
            <ListGroup.ItemContent className="gap-0.5">
              <AppText variant="body" className="font-semibold leading-5 text-ink">
                {call.title}
              </AppText>
              <AppText variant="small">
                {SUBUNITS[call.hostId].name} · {getCallMeta(call)}
              </AppText>
            </ListGroup.ItemContent>
            <ListGroup.ItemSuffix>
              <StatusPill status={isCallOpen(call) ? 'published' : 'closed'} />
            </ListGroup.ItemSuffix>
          </ListGroup.Item>
        </Fragment>
      ))}
    </ListGroup>
  );
}
