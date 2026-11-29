import { Dialog } from 'heroui-native';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  dismissLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Asks before something is taken away. */
export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  dismissLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => (open ? undefined : onCancel())}>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="rounded-card">
          <View className="mb-4 gap-1.5">
            <Dialog.Title className="font-ui text-section font-bold text-ink">{title}</Dialog.Title>
            <Dialog.Description className="font-ui text-body text-ink-body">
              {message}
            </Dialog.Description>
          </View>
          <View className="gap-2">
            <AppButton label={confirmLabel} variant="destructive" size="sm" onPress={onConfirm} />
            <AppButton label={dismissLabel} variant="outline" size="sm" onPress={onCancel} />
          </View>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
