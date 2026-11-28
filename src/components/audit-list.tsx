import { ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';

import { AppText } from '@/components/app-text';
import type { AuditEntry } from '@/types/points';

type AuditListProps = {
  entries: readonly AuditEntry[];
};

/** Who changed which points. Revoked awards are struck through and say why. */
export function AuditList({ entries }: AuditListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-banner border border-border p-0 shadow-none">
      {entries.map((entry, index) => (
        <Fragment key={entry.id}>
          {index > 0 ? <Separator /> : null}
          <ListGroup.Item disabled className="px-3.5 py-2.5">
            <ListGroup.ItemContent className="gap-0.5">
              {entry.revokedReason ? (
                <>
                  <AppText variant="meta">
                    <AppText variant="meta" className="line-through">
                      {entry.amount} · {entry.description}
                    </AppText>{' '}
                    revoked
                  </AppText>
                  <AppText variant="meta" className="text-danger">
                    Reason: {entry.revokedReason} · {entry.meta}
                  </AppText>
                </>
              ) : (
                <>
                  <AppText variant="meta" className="text-ink">
                    <AppText variant="meta" className="font-bold text-ink">
                      {entry.amount}
                    </AppText>{' '}
                    · {entry.description}
                  </AppText>
                  <AppText variant="meta">{entry.meta}</AppText>
                </>
              )}
            </ListGroup.ItemContent>
          </ListGroup.Item>
        </Fragment>
      ))}
    </ListGroup>
  );
}
