import { Avatar, cn, ControlField, SearchField } from 'heroui-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { filterMembers } from '@/lib/members';
import type { Member } from '@/types/member';

type MemberPickerProps = {
  members: readonly Member[];
  selectedIds: readonly string[];
  onChange: (selectedIds: string[]) => void;
};

/** Searchable checklist of members. Searching never changes who is selected. */
export function MemberPicker({ members, selectedIds, onChange }: MemberPickerProps) {
  const [query, setQuery] = useState('');
  const results = filterMembers(members, query);

  return (
    <View className="gap-2.5">
      <SearchField value={query} onChange={setQuery}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            accessibilityLabel="Search members"
            placeholder="Name, email or IEEE number"
            className="h-touch font-ui text-[14px]"
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <View className="gap-1.5">
        {results.map((member) => {
          const isSelected = selectedIds.includes(member.id);

          return (
            <ControlField
              key={member.id}
              isSelected={isSelected}
              onSelectedChange={(value) =>
                onChange(
                  value
                    ? [...selectedIds, member.id]
                    : selectedIds.filter((id) => id !== member.id),
                )
              }
              className={cn(
                'gap-2.5 rounded-control border px-2.5 py-2',
                isSelected
                  ? 'border-brand-tint-border bg-brand-tint-soft'
                  : 'border-border bg-surface',
              )}>
              <ControlField.Indicator variant="checkbox" />
              <Avatar size="sm" alt={member.name} className="size-8 bg-brand-tint">
                <Avatar.Fallback>
                  <AppText variant="small" className="font-bold text-on-tint-icon">
                    {member.initials}
                  </AppText>
                </Avatar.Fallback>
              </Avatar>
              <View className="flex-1">
                <AppText variant="row">{member.name}</AppText>
                <AppText variant="caption" className="font-normal">
                  {member.detail}
                </AppText>
              </View>
            </ControlField>
          );
        })}
        {results.length === 0 ? <AppText variant="meta">No member matches that name.</AppText> : null}
      </View>
    </View>
  );
}
