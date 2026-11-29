import { View } from 'react-native';

import { AppText } from '@/components/app-text';
import { getDateParts } from '@/lib/date';

type DateBlockProps = {
  /** ISO 8601 */
  date: string;
};

/** Month over day, as used on event cards. */
export function DateBlock({ date }: DateBlockProps) {
  const { month, day } = getDateParts(date);

  return (
    <View className="w-13 items-center justify-center self-stretch rounded-button bg-fill-subtle py-2">
      <AppText variant="overline">{month}</AppText>
      <AppText variant="stat" className="text-title-s">
        {day}
      </AppText>
    </View>
  );
}
