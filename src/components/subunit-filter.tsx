import { ScrollView } from 'react-native';

import { FilterChip } from '@/components/filter-chip';
import { SUBUNITS } from '@/data/subunits';
import type { FeedFilters } from '@/types/feed';

type SubunitFilterProps = {
  value: FeedFilters['subunit'];
  onChange: (value: FeedFilters['subunit']) => void;
};

/** "All" plus one chip per subunit, in a horizontal strip. */
export function SubunitFilter({ value, onChange }: SubunitFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel="Filter by subunit"
      // The vertical padding keeps the chips' touch slop inside the scroll view.
      contentContainerClassName="gap-2 px-gutter py-1">
      <FilterChip label="All" isSelected={value === 'all'} onPress={() => onChange('all')} />
      {Object.values(SUBUNITS).map((subunit) => (
        <FilterChip
          key={subunit.id}
          label={subunit.name}
          subunitId={subunit.id}
          isSelected={value === subunit.id}
          onPress={() => onChange(subunit.id)}
        />
      ))}
    </ScrollView>
  );
}
