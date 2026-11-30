import { LinkButton, ListGroup, Separator } from 'heroui-native';
import { Fragment, useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { FormField } from '@/components/form-field';
import type { AuditEntry } from '@/types/points';

type AuditListProps = {
  entries: readonly AuditEntry[];
  isBusy?: boolean;
  /** Resolves to `true` once the award is taken back. */
  onRevoke: (id: string, reason: string) => Promise<boolean>;
};

/** Who changed which points. Revoked awards are struck through and say why. */
export function AuditList({ entries, isBusy = false, onRevoke }: AuditListProps) {
  // The one entry whose reason is being written.
  const [revokingId, setRevokingId] = useState<string>();
  const [reason, setReason] = useState('');

  const close = () => {
    setRevokingId(undefined);
    setReason('');
  };

  return (
    <ListGroup className="overflow-hidden rounded-banner border border-border p-0 shadow-none">
      {entries.map((entry, index) => (
        <Fragment key={entry.id}>
          {index > 0 ? <Separator /> : null}
          <View className="gap-0.5 px-3.5 py-2.5">
            {entry.revoked ? (
              <>
                <AppText variant="meta">
                  <AppText variant="meta" className="line-through">
                    {entry.amount} · {entry.description}
                  </AppText>{' '}
                  revoked
                </AppText>
                <AppText variant="meta">{entry.meta}</AppText>
                <AppText variant="meta" className="text-danger">
                  Reason: {entry.revoked.reason} · by {entry.revoked.by}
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
            {entry.canRevoke && revokingId !== entry.id ? (
              <LinkButton
                className="min-h-touch self-start"
                accessibilityLabel={`Revoke ${entry.amount} · ${entry.description}`}
                onPress={() => {
                  setReason('');
                  setRevokingId(entry.id);
                }}>
                <LinkButton.Label className="font-ui text-meta font-semibold text-danger">
                  Revoke
                </LinkButton.Label>
              </LinkButton>
            ) : null}
            {entry.canRevoke && revokingId === entry.id ? (
              <View className="mt-2 gap-2.5">
                <FormField
                  label="Why are you revoking it?"
                  helper="The member sees this reason."
                  autoFocus
                  maxLength={300}
                  value={reason}
                  onChangeText={setReason}
                />
                <View className="flex-row gap-2">
                  <AppButton
                    label="Keep it"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onPress={close}
                  />
                  <AppButton
                    label="Revoke"
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    isDisabled={isBusy || !reason.trim()}
                    onPress={async () => {
                      if (await onRevoke(entry.id, reason.trim())) close();
                    }}
                  />
                </View>
              </View>
            ) : null}
          </View>
        </Fragment>
      ))}
    </ListGroup>
  );
}
