import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { InfoBanner } from '@/components/info-banner';

type DataStateProps = {
  isLoading: boolean;
  hasFailed: boolean;
  onRetry: () => void;
};

/** What shows while a screen's data is loading, or after it fails. */
export function DataState({ isLoading, hasFailed, onRetry }: DataStateProps) {
  if (hasFailed) {
    return (
      <View accessibilityLiveRegion="polite" className="gap-2.5">
        <InfoBanner tone="warning" message="This couldn’t be loaded. Check your connection." />
        <AppButton label="Try again" variant="outline" size="md" onPress={onRetry} />
      </View>
    );
  }

  return isLoading ? <AppText variant="meta">Loading…</AppText> : null;
}
