import { View } from 'react-native';
import type { ReactNode } from 'react';

import { AppText } from '@/components/app-text';

type GroupLabelProps = {
  children: string;
  /** Shown opposite the label, e.g. a text link. */
  action?: ReactNode;
};

/** Uppercase label above a grouped list. */
export function GroupLabel({ children, action }: GroupLabelProps) {
  return (
    <View className="mb-2 mt-4.5 flex-row items-center justify-between gap-3">
      <AppText variant="overline" accessibilityRole="header" className="flex-1">
        {children}
      </AppText>
      {action}
    </View>
  );
}
