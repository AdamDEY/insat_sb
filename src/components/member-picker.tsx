import { Avatar, cn, ControlField, SearchField } from 'heroui-native';
import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Member } from '@/types/member';

type MemberPickerProps = {
  query: string;
  onQueryChange: (query: string) => void;
  /** Matches for the query. Missing while they load. */
  results?: readonly Member[];
  selected: readonly Member[];
  onChange: (selected: Member[]) => void;
};

/** Searchable checklist of members. Searching never changes who is selected. */
export function MemberPicker({
  query,
  onQueryChange,
  results,
  selected,
  onChange,
}: MemberPickerProps) {
  const matches = results ?? [];
  // Someone already picked stays in the list when the search no longer finds them.
  const kept = selected.filter((member) => !matches.some((match) => match.id === member.id));

  return (
    <View className="gap-2.5">
      <SearchField value={query} onChange={onQueryChange}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            accessibilityLabel="Search members"
            placeholder="Name, email or IEEE number"
            autoCorrect={false}
            className="h-touch font-ui text-[14px]"
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <View className="gap-1.5">
        {[...kept, ...matches].map((member) => {
          const isSelected = selected.some((item) => item.id === member.id);

          return (
            <ControlField
              key={member.id}
              isSelected={isSelected}
              onSelectedChange={(value) =>
                onChange(
                  value
                    ? [...selected, member]
                    : selected.filter((item) => item.id !== member.id),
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
        {results?.length === 0 ? (
          <AppText variant="meta">No other member matches that search.</AppText>
        ) : null}
      </View>
    </View>
  );
}
