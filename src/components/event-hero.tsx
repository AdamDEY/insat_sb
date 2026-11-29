import { router } from 'expo-router';
import { Chip, cn } from 'heroui-native';
import { Bookmark, ChevronLeft, Share2 } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

type EventHeroProps = {
  hostId: SubunitId;
  hostLabel: string;
  kind: string;
  title: string;
  organizer?: string;
  topInset: number;
};

/** Header in the host's colour with back, save and share actions. */
export function EventHero({ hostId, hostLabel, kind, title, organizer, topInset }: EventHeroProps) {
  const host = SUBUNITS[hostId];

  return (
    <View
      className={cn('overflow-hidden px-gutter pb-6', host.solidBg)}
      style={{ paddingTop: topInset }}>
      <View
        pointerEvents="none"
        className={cn(
          'absolute -bottom-15 -end-10 size-50 rounded-full border-[28px]',
          host.heroRing,
        )}
      />
      <View className="flex-row justify-between">
        <IconButton
          icon={ChevronLeft}
          tone="dark"
          className={host.heroButtonBg}
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        <View className="flex-row gap-2">
          {/* Save and share do nothing yet. */}
          <IconButton
            icon={Bookmark}
            tone="dark"
            className={host.heroButtonBg}
            accessibilityLabel="Save"
          />
          <IconButton
            icon={Share2}
            tone="dark"
            className={host.heroButtonBg}
            accessibilityLabel="Share"
          />
        </View>
      </View>
      <View className="mt-7 flex-row gap-1.5">
        <Chip size="sm" pointerEvents="none" className="rounded-tag bg-surface px-2.5 py-1">
          <Chip.Label
            className={cn('font-ui text-nav font-bold uppercase tracking-[0.6px]', host.solidText)}>
            {hostLabel}
          </Chip.Label>
        </Chip>
        <Chip size="sm" pointerEvents="none" className={cn('rounded-tag px-2.5 py-1', host.heroButtonBg)}>
          <Chip.Label className="font-ui text-nav font-bold uppercase tracking-[0.6px] text-on-navy">
            {kind}
          </Chip.Label>
        </Chip>
      </View>
      <AppText variant="titleL" accessibilityRole="header" className="mt-3 text-on-navy">
        {title}
      </AppText>
      {organizer ? (
        <AppText variant="label" className={cn('mt-2 font-normal', host.tintText)}>
          Organized by {organizer}
        </AppText>
      ) : null}
    </View>
  );
}
