import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminHeader } from '@/components/admin-header';

// The design reserves 56 above the header content on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;

type AdminTabScreenProps = {
  header: Omit<ComponentProps<typeof AdminHeader>, 'topInset'>;
  children: ReactNode;
};

/** Admin tab: the navy header scrolls with the content under a navy status bar. */
export function AdminTabScreen({ header, children }: AdminTabScreenProps) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  return (
    <View className="flex-1 bg-background">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
        {/* Keeps the area above the header navy when the list bounces. */}
        <View className="absolute -top-96 start-0 end-0 h-96 bg-navy-900" />
        <AdminHeader {...header} topInset={Math.max(MIN_TOP_INSET, insets.top + TOP_GAP)} />
        {children}
      </ScrollView>
      {/* Light status bar text stays readable once the header scrolls away. */}
      <View
        pointerEvents="none"
        className="absolute start-0 end-0 top-0 bg-navy-900"
        style={{ height: insets.top }}
      />
    </View>
  );
}
