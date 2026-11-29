import { Avatar } from 'heroui-native';
import { ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { AppText } from '@/components/app-text';
import type { MemberProfile } from '@/types/profile';

const VERIFIED_ICON_SIZE = 14;

type ProfileHeaderProps = {
  profile: Pick<MemberProfile, 'name' | 'initials' | 'detail' | 'isVerifiedIeee'>;
};

/** The member's avatar, name, studies and IEEE verification. */
export function ProfileHeader({ profile }: ProfileHeaderProps) {
  const accent = useCSSVariable('--color-accent') as string;

  return (
    <View className="flex-row items-center gap-3.5">
      <Avatar alt={profile.name} className="size-16 rounded-hero bg-accent">
        <Avatar.Fallback>
          <AppText variant="titleM" className="text-on-navy">
            {profile.initials}
          </AppText>
        </Avatar.Fallback>
      </Avatar>
      <View className="flex-1">
        <AppText variant="titleS" accessibilityRole="header">
          {profile.name}
        </AppText>
        <AppText variant="label" className="mt-0.5 font-normal text-muted">
          {profile.detail}
        </AppText>
        {profile.isVerifiedIeee ? (
          <View className="mt-1.5 flex-row items-center gap-1">
            <ShieldCheck size={VERIFIED_ICON_SIZE} color={accent} />
            <AppText variant="small" className="font-bold text-accent">
              Verified IEEE member
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}
