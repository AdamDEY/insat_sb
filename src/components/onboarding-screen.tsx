import { router, useCanGoBack } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/icon-button';

// The design reserves 56 above and 32 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 32;

type OnboardingScreenProps = {
  /** Trailing item of the back button row. */
  headerAccessory?: ReactNode;
  /** Turn off on a starting screen. */
  showBack?: boolean;
  children: ReactNode;
};

/**
 * White screen with 24px sides and a back button when there's history. Children can pin to the
 * bottom with `mt-auto`.
 */
export function OnboardingScreen({
  headerAccessory,
  showBack = true,
  children,
}: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const canGoBack = useCanGoBack();

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP),
          paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom),
        }}>
        <View className="flex-1 px-6">
          <View className="flex-row items-center justify-between gap-3">
            {showBack && canGoBack ? (
              <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
            ) : (
              // Nothing to return to. Holds the row's height.
              <View className="size-touch" />
            )}
            {headerAccessory}
          </View>
          {children}
        </View>
      </ScrollView>
      {/* Keeps scrolled content out from under the status bar. */}
      <View
        pointerEvents="none"
        className="absolute start-0 end-0 top-0 bg-surface"
        style={{ height: insets.top }}
      />
    </View>
  );
}
