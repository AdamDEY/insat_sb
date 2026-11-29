import type { ReactNode } from 'react';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';

type TabPlaceholderProps = {
  title: string;
  children?: ReactNode;
};

/** Stands in for a tab whose screen isn't built yet. */
export function TabPlaceholder({ title, children }: TabPlaceholderProps) {
  return (
    <Screen>
      <ScreenHeader title={title} />
      <AppText>This screen is not built yet.</AppText>
      {children}
    </Screen>
  );
}
