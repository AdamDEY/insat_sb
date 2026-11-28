import { cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// The design reserves 56 above and about 30 below on a 390×844 frame.
const MIN_TOP_INSET = 56;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 28;

type ScreenProps = {
  children: ReactNode;
  /** Sticky bottom bar. A screen has this or the bottom nav, never both. */
  footer?: ReactNode;
  contentClassName?: string;
};

/** Light screen: app background, safe areas, 20px gutters and an optional sticky bar. */
export function Screen({ children, footer, contentClassName }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const top = Math.max(MIN_TOP_INSET, insets.top + TOP_GAP);
  const bottom = Math.max(MIN_BOTTOM_INSET, insets.bottom);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: top, paddingBottom: footer ? 0 : bottom }}>
        <View className={cn('gap-4 px-gutter pb-4', contentClassName)}>{children}</View>
      </ScrollView>
      {footer ? (
        <View
          className="gap-2 border-t border-border bg-surface px-gutter pt-3.5"
          style={{ paddingBottom: bottom }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}
