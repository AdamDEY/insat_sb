import { Avatar, Chip, cn, ListGroup, Separator } from 'heroui-native';
import { Trash2 } from 'lucide-react-native';
import { Fragment } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { IconButton } from '@/components/icon-button';
import { SUBUNITS } from '@/data/subunits';
import type { TeamAdmin, TeamGroupData } from '@/types/team';

type TeamGroupProps = {
  group: TeamGroupData;
  /** Leave out when these admins can't be removed: their position shows instead. */
  onRemove?: (admin: TeamAdmin) => void;
};

/** One subunit's admins under its name and colour. */
export function TeamGroup({ group, onRemove }: TeamGroupProps) {
  const subunit = SUBUNITS[group.hostId];

  return (
    <View className="mt-4 gap-2">
      <View className="flex-row items-center gap-2">
        <View className={cn('size-2.5 rounded-bar', subunit.solidBg)} />
        <AppText variant="overline" accessibilityRole="header" className="text-small text-ink">
          {group.title}
        </AppText>
      </View>
      <ListGroup className="overflow-hidden rounded-banner border border-border p-0 shadow-none">
        {group.admins.map((admin, index) => (
          <Fragment key={admin.id}>
            {index > 0 ? <Separator /> : null}
            <ListGroup.Item disabled={!onRemove} className="gap-2.5 px-3.5 py-2.5">
              <ListGroup.ItemPrefix>
                <Avatar size="sm" alt={admin.name} className={cn('size-8.5', subunit.tintBg)}>
                  <Avatar.Fallback>
                    <AppText variant="small" className={cn('font-bold', subunit.onTintText)}>
                      {admin.initials}
                    </AppText>
                  </Avatar.Fallback>
                </Avatar>
              </ListGroup.ItemPrefix>
              <ListGroup.ItemContent>
                <AppText variant="row">{admin.name}</AppText>
                <AppText variant="caption" numberOfLines={1} className="font-normal">
                  {admin.email}
                </AppText>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                {onRemove ? (
                  <IconButton
                    icon={Trash2}
                    accessibilityLabel={`Remove ${admin.name}'s admin access`}
                    onPress={() => onRemove(admin)}
                  />
                ) : (
                  <Chip size="sm" pointerEvents="none" className="bg-fill-subtle px-2 py-1">
                    <Chip.Label className="font-ui text-nav font-bold text-ink-secondary">
                      {admin.position}
                    </Chip.Label>
                  </Chip>
                )}
              </ListGroup.ItemSuffix>
            </ListGroup.Item>
          </Fragment>
        ))}
      </ListGroup>
    </View>
  );
}
