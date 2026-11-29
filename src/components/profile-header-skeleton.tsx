import { Skeleton } from 'heroui-native';
import { View } from 'react-native';

/** Holds the place of `ProfileHeader` while the profile loads. */
export function ProfileHeaderSkeleton() {
  return (
    <View
      accessible
      accessibilityLabel="Loading your profile"
      className="flex-row items-center gap-3.5">
      <Skeleton className="size-16 rounded-hero" />
      <View className="flex-1 gap-2">
        <Skeleton className="h-5 w-3/5 rounded-tag" />
        <Skeleton className="h-4 w-2/5 rounded-tag" />
      </View>
    </View>
  );
}
