import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';

// The design reserves 56 above and 30 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 30;

type AdminFormScreenProps = {
  title: string;
  subtitle: string;
  /** Buttons in the sticky bottom bar. */
  footer: ReactNode;
  children: ReactNode;
};

/** Admin form: navy header with back, scrolling sections and a sticky action bar. */
export function AdminFormScreen({ title, subtitle, footer, children }: AdminFormScreenProps) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  return (
    <View className="flex-1 bg-background">
      {isFocused ? <StatusBar style="light" /> : null}
      <View
        className="flex-row items-center gap-3 bg-navy-900 px-gutter pb-4.5"
        style={{ paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP) }}>
        <IconButton
          icon={ChevronLeft}
          tone="dark"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/admin'))}
        />
        <View className="flex-1 gap-px">
          <AppText variant="titleXs" accessibilityRole="header" className="text-on-navy">
            {title}
          </AppText>
          <AppText variant="small" className="text-on-navy-muted">
            {subtitle}
          </AppText>
        </View>
      </View>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
        <View className="gap-4 px-gutter py-4.5">{children}</View>
      </ScrollView>
      <View
        className="flex-row gap-2.5 border-t border-border bg-surface px-gutter pt-3.5"
        style={{ paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom) }}>
        {footer}
      </View>
    </View>
  );
}
