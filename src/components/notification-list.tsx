import { cn, ListGroup, Separator } from 'heroui-native';
import { Award, CalendarX, Ticket, UserCheck, Zap, type LucideIcon } from 'lucide-react-native';
import { Fragment } from 'react';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import { describeNotification, formatAge } from '@/lib/notifications';
import type { NotificationItem, NotificationKind } from '@/types/notification';

const ICON_SIZE = 19;

type Style = { icon: LucideIcon; tile: string; color: string };

const STYLES: Record<NotificationKind, Style> = {
  new_event: { icon: Zap, tile: 'bg-accent', color: '--color-on-navy' },
  event_cancelled: { icon: CalendarX, tile: 'bg-fill-subtle', color: '--color-ink' },
  seat_confirmed: { icon: Ticket, tile: 'bg-success-bg', color: '--color-success-strong' },
  application: { icon: UserCheck, tile: 'bg-brand-tint', color: '--color-on-tint-icon' },
  points: { icon: Award, tile: 'bg-warning-bg', color: '--color-warning-strong' },
};

type NotificationListProps = {
  items: readonly NotificationItem[];
  onPress: (item: NotificationItem) => void;
};

/** Notifications in one card. Unread ones are tinted and dotted. */
export function NotificationList({ items, onPress }: NotificationListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {index > 0 ? <Separator /> : null}
          <NotificationRow item={item} onPress={() => onPress(item)} />
        </Fragment>
      ))}
    </ListGroup>
  );
}

type NotificationRowProps = {
  item: NotificationItem;
  onPress: () => void;
};

function NotificationRow({ item, onPress }: NotificationRowProps) {
  const { icon: Icon, tile, color } = STYLES[item.kind];
  const iconColor = useCSSVariable(color) as string;
  const { lead, text } = describeNotification(item);
  const meta = `${SUBUNITS[item.hostId].name} · ${formatAge(item.createdAt)}`;

  return (
    <ListGroup.Item
      accessibilityRole="button"
      accessibilityLabel={`${item.isRead ? '' : 'Unread. '}${lead} ${text} ${meta}`}
      className={cn('items-start gap-3 p-3.5', !item.isRead && 'bg-brand-tint-soft')}
      onPress={onPress}>
      <View className={cn('size-10 items-center justify-center rounded-control', tile)}>
        <Icon size={ICON_SIZE} color={iconColor} />
      </View>
      <View className="flex-1 gap-1">
        <AppText className="text-ink">
          <AppText className="font-bold text-ink">{lead}</AppText> {text}
        </AppText>
        <AppText variant="small">{meta}</AppText>
      </View>
      {item.isRead ? null : <View className="mt-1.5 size-2 rounded-full bg-accent" />}
    </ListGroup.Item>
  );
}
