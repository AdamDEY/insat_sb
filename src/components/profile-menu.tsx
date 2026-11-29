import { ControlField, ListGroup, Separator } from 'heroui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';

const CHEVRON_SIZE = 16;
const ROW = 'min-h-13 gap-3 px-3.5 py-2';

type ProfileMenuProps = {
  /** Leave out to hide "My applications". */
  applicationsUnderReview?: number;
  onApplicationsPress?: () => void;
  /** Leave out to hide "My certificates". */
  certificatesAvailable?: number;
  showsNameInRankings: boolean;
  onShowsNameInRankingsChange: (value: boolean) => void;
  onSignOut: () => void;
};

/** Account links and settings. Rows get a destination when their screens exist. */
export function ProfileMenu({
  applicationsUnderReview,
  onApplicationsPress,
  certificatesAvailable,
  showsNameInRankings,
  onShowsNameInRankingsChange,
  onSignOut,
}: ProfileMenuProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {applicationsUnderReview !== undefined ? (
        <>
          <MenuRow
            label="My applications"
            onPress={onApplicationsPress}
            suffix={
              applicationsUnderReview > 0 ? (
                <View className="rounded-full bg-warning-bg px-2 py-0.5">
                  <AppText variant="small" className="font-bold text-warning-strong">
                    {applicationsUnderReview} under review
                  </AppText>
                </View>
              ) : undefined
            }
          />
          <Separator />
        </>
      ) : null}
      {certificatesAvailable !== undefined ? (
        <>
          <MenuRow
            label="My certificates"
            suffix={
              <AppText variant="label" className="font-normal text-muted">
                {certificatesAvailable} available
              </AppText>
            }
          />
          <Separator />
        </>
      ) : null}
      <MenuRow label="Notification preferences" />
      <Separator />
      <ControlField
        isSelected={showsNameInRankings}
        onSelectedChange={onShowsNameInRankingsChange}
        className={ROW}>
        <AppText className="flex-1 font-medium text-ink">Show my name in rankings</AppText>
        <ControlField.Indicator variant="checkbox" />
      </ControlField>
      <Separator />
      <MenuRow label="Download my attendance data" />
      <Separator />
      <ListGroup.Item accessibilityRole="button" className={ROW} onPress={onSignOut}>
        <ListGroup.ItemContent>
          <AppText className="font-semibold text-danger">Sign out</AppText>
        </ListGroup.ItemContent>
      </ListGroup.Item>
    </ListGroup>
  );
}

type MenuRowProps = {
  label: string;
  /** Replaces the chevron. */
  suffix?: ReactNode;
  onPress?: () => void;
};

function MenuRow({ label, suffix, onPress }: MenuRowProps) {
  const chevron = useCSSVariable('--color-icon-muted') as string;

  return (
    <ListGroup.Item accessibilityRole="button" className={ROW} onPress={onPress}>
      <ListGroup.ItemContent>
        <AppText className="font-medium text-ink">{label}</AppText>
      </ListGroup.ItemContent>
      {suffix ?? <ListGroup.ItemSuffix iconProps={{ size: CHEVRON_SIZE, color: chevron }} />}
    </ListGroup.Item>
  );
}
