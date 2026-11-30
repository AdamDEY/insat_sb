import { Chip, cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { SubunitId } from '@/types/subunit';

type AdminHeaderProps = {
  hostId: SubunitId;
  hostLabel: string;
  title: string;
  subtitle?: string;
  topInset: number;
  /** Sits opposite the role pill. */
  action?: ReactNode;
  titleVariant?: 'titleM' | 'titleS';
  children?: ReactNode;
};

/** Navy band with the role pill: how admins know they're in admin mode. */
export function AdminHeader({
  hostId,
  hostLabel,
  title,
  subtitle,
  topInset,
  action,
  titleVariant = 'titleM',
  children,
}: AdminHeaderProps) {
  return (
    <View className="bg-navy-900 px-gutter pb-5" style={{ paddingTop: topInset }}>
      <View className="min-h-touch flex-row items-center justify-between gap-3">
        <Chip
          size="sm"
          pointerEvents="none"
          className={cn('shrink self-center rounded-tag px-2.5 py-1', SUBUNITS[hostId].solidBg)}>
          <Chip.Label className="font-ui text-nav font-bold uppercase tracking-[0.6px] text-on-navy">
            Admin · {hostLabel}
          </Chip.Label>
        </Chip>
        {action}
      </View>
      <AppText variant={titleVariant} accessibilityRole="header" className="mt-1 text-on-navy">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="meta" className="mt-0.5 text-on-navy-muted">
          {subtitle}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}
