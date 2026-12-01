import { Bell } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';

// A longer number wouldn't fit the badge.
const MAX_SHOWN = 9;

type NotificationButtonProps = {
  unreadCount: number;
  onPress?: () => void;
};

/** Bell with the unread badge. */
export function NotificationButton({ unreadCount, onPress }: NotificationButtonProps) {
  return (
    <View>
      <IconButton
        icon={Bell}
        className="rounded-button"
        accessibilityLabel={`Notifications, ${unreadCount} unread`}
        onPress={onPress}
      />
      {unreadCount > 0 ? (
        <View
          pointerEvents="none"
          className="absolute end-1.5 top-1.5 h-4.5 min-w-4.5 items-center justify-center rounded-full border-2 border-surface bg-badge">
          <AppText variant="nav" className="text-[10px] leading-3 font-bold text-on-navy">
            {unreadCount > MAX_SHOWN ? `${MAX_SHOWN}+` : unreadCount}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
