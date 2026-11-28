import { LinkButton } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';

type SectionHeadingProps = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

/** Section title with an optional text link. */
export function SectionHeading({ title, actionLabel, onActionPress }: SectionHeadingProps) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <AppText variant="section" accessibilityRole="header" className="text-card-title">
        {title}
      </AppText>
      {actionLabel ? (
        // Negative margin keeps a 44px target without pushing the sections apart.
        <LinkButton className="-my-3 min-h-touch" onPress={onActionPress}>
          <LinkButton.Label className="font-ui text-label font-semibold text-accent">
            {actionLabel}
          </LinkButton.Label>
        </LinkButton>
      ) : null}
    </View>
  );
}
