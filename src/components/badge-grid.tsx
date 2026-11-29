import { cn } from 'heroui-native';
import { Clock, Lock, Users, Zap, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import type { Badge, BadgeKind } from '@/types/profile';

const ICON_SIZE = 18;

type BadgeStyle = { icon: LucideIcon; bg: string; color: string };

const KINDS: Record<BadgeKind, BadgeStyle> = {
  hackathon: { icon: Zap, bg: 'bg-warning-bg', color: '--color-warning-strong' },
  punctual: { icon: Clock, bg: 'bg-success-bg', color: '--color-success' },
  explorer: { icon: Users, bg: 'bg-ias-tint', color: '--color-ias' },
};

const LOCKED: BadgeStyle = { icon: Lock, bg: 'bg-fill-subtle', color: '--color-muted' };

type BadgeGridProps = {
  badges: readonly Badge[];
};

/** Badges in equal columns. Ones still to earn are dashed and show a lock. */
export function BadgeGrid({ badges }: BadgeGridProps) {
  return (
    <View className="flex-row gap-2">
      {badges.map((badge) => (
        <BadgeTile key={badge.id} badge={badge} />
      ))}
    </View>
  );
}

function BadgeTile({ badge }: { badge: Badge }) {
  const { icon: Icon, bg, color } = badge.isEarned ? KINDS[badge.kind] : LOCKED;
  const iconColor = useCSSVariable(color) as string;

  return (
    <View
      accessible
      accessibilityLabel={badge.isEarned ? badge.label : `${badge.label}, locked`}
      className={cn(
        'flex-1 items-center rounded-banner border bg-surface px-1 py-3',
        badge.isEarned ? 'border-border' : 'border-dashed border-border-input',
      )}>
      <View className={cn('size-9 items-center justify-center rounded-full', bg)}>
        <Icon size={ICON_SIZE} color={iconColor} />
      </View>
      <AppText
        variant="nav"
        className={cn('mt-1.5 text-center font-semibold', badge.isEarned ? 'text-ink' : 'text-muted')}>
        {badge.label}
      </AppText>
    </View>
  );
}
