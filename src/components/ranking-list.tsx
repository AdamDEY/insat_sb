import { cn, ListGroup, Separator } from 'heroui-native';
import { Fragment } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { SUBUNITS } from '@/data/subunits';
import type { RankedMember } from '@/types/ranking';

type RankingListProps = {
  /** In order. */
  members: readonly RankedMember[];
};

/** Everyone's place, with the member's own line picked out. */
export function RankingList({ members }: RankingListProps) {
  return (
    <ListGroup className="overflow-hidden rounded-card border border-border p-0 shadow-none">
      {members.map((member, index) => {
        const previous = members[index - 1];
        // The member's own line can sit far below the rest of the list.
        const isAfterGap = previous !== undefined && member.place > previous.place + 1 && member.isMe;
        const subunits = member.subunitIds.map((id) => SUBUNITS[id].name).join(', ');
        const textClass = member.isMe ? 'text-on-tint-strong' : 'text-ink';

        return (
          // Names can repeat, so the position in the list is part of the key.
          <Fragment key={`${member.place}-${member.name}-${index}`}>
            {index > 0 ? <Separator /> : null}
            {isAfterGap ? (
              <>
                <AppText variant="small" className="px-3.5 py-1" accessibilityLabel="More members">
                  ⋯
                </AppText>
                <Separator />
              </>
            ) : null}
            <View
              accessible
              className={cn(
                'flex-row items-center gap-2.5 px-3.5 py-3',
                member.isMe && 'bg-brand-tint',
              )}>
              <AppText variant="stat" className={cn('w-8 text-section', textClass)}>
                {member.place}
              </AppText>
              <AppText className={cn('flex-1', textClass, member.isMe && 'font-bold')}>
                {member.isMe ? `You · ${member.name}` : member.name}
                {subunits ? <AppText variant="small"> · {subunits}</AppText> : null}
              </AppText>
              <AppText className={cn('font-bold', textClass)}>{member.score}</AppText>
            </View>
          </Fragment>
        );
      })}
    </ListGroup>
  );
}
