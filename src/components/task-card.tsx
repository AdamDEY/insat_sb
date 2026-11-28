import { Card, cn, LinkButton } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

const TONES = {
  warning: {
    card: 'border-warning-border bg-warning-bg-soft',
    tile: 'bg-warning-solid',
    count: 'text-ink',
    title: 'text-warning-deep',
    detail: 'text-warning-strong',
    action: 'text-warning-strong',
  },
  info: {
    card: 'border-border bg-surface',
    tile: 'bg-brand-tint',
    count: 'text-accent',
    title: 'text-ink',
    detail: 'text-muted',
    action: 'text-accent',
  },
} as const;

type TaskCardProps = {
  count: number;
  title: string;
  detail: string;
  actionLabel: string;
  tone?: keyof typeof TONES;
  onPress?: () => void;
};

/** Something waiting for the admin: how many, what, and the action. */
export function TaskCard({
  count,
  title,
  detail,
  actionLabel,
  tone = 'info',
  onPress,
}: TaskCardProps) {
  const styles = TONES[tone];

  return (
    <Card
      className={cn(
        'flex-row items-center gap-3 rounded-banner border px-3.5 py-3 shadow-none',
        styles.card,
      )}>
      <View className={cn('size-9 items-center justify-center rounded-small', styles.tile)}>
        <AppText variant="stat" className={cn('text-section', styles.count)}>
          {count}
        </AppText>
      </View>
      <View className="flex-1 gap-0.5">
        <AppText variant="row" className={cn('font-bold', styles.title)}>
          {title}
        </AppText>
        <AppText variant="small" className={styles.detail}>
          {detail}
        </AppText>
      </View>
      <LinkButton
        className="min-h-touch"
        accessibilityLabel={`${actionLabel}: ${title}`}
        onPress={onPress}>
        <LinkButton.Label className={cn('font-ui text-label font-bold', styles.action)}>
          {actionLabel}
        </LinkButton.Label>
      </LinkButton>
    </Card>
  );
}
