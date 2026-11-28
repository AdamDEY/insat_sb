import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type FormSectionProps = {
  title?: string;
  /** Shown opposite the title, e.g. a text link. */
  action?: ReactNode;
  children: ReactNode;
};

/** White card grouping related fields. */
export function FormSection({ title, action, children }: FormSectionProps) {
  return (
    <View className="gap-3.5 rounded-card border border-border bg-surface p-3.5">
      {title ? (
        <View className="flex-row items-center justify-between gap-3">
          <AppText variant="body" className="font-bold text-ink" accessibilityRole="header">
            {title}
          </AppText>
          {action}
        </View>
      ) : null}
      {children}
    </View>
  );
}
