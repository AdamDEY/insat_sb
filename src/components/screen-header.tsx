import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  /** Trailing action, e.g. an IconButton. */
  action?: ReactNode;
};

/** Header row: back button, title and an optional action. */
export function ScreenHeader({ title, subtitle, showBack = false, action }: ScreenHeaderProps) {
  return (
    <View className="flex-row items-center gap-3">
      {showBack ? (
        <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      ) : null}
      <View className="flex-1 gap-0.5">
        <AppText variant={showBack ? 'titleXs' : 'titleM'} accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? <AppText variant="meta">{subtitle}</AppText> : null}
      </View>
      {action}
    </View>
  );
}
