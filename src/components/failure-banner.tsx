import { View } from 'react-native';

import { InfoBanner } from '@/components/info-banner';

type FailureBannerProps = {
  message?: string;
};

/** Announces why an action failed. Renders nothing without a message. */
export function FailureBanner({ message }: FailureBannerProps) {
  return message ? (
    <View accessibilityLiveRegion="polite">
      <InfoBanner tone="warning" message={message} />
    </View>
  ) : null;
}
