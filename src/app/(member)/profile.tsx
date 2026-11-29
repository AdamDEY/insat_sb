import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { FollowingChips } from '@/components/following-chips';
import { InfoBanner } from '@/components/info-banner';
import { ProfileHeader } from '@/components/profile-header';
import { ProfileHeaderSkeleton } from '@/components/profile-header-skeleton';
import { ProfileMenu } from '@/components/profile-menu';
import { Screen } from '@/components/screen';
import { SectionHeading } from '@/components/section-heading';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/lib/supabase';

/** Screen 11 of the design. Badges, certificates and applications return once they have data. */
export default function ProfileScreen() {
  const profileState = useProfile();
  // Not saved yet: there's no ranking to hide a name from.
  const [showsName, setShowsName] = useState(true);

  // This device only. Ending the session sends the root layout to sign in and drops the history.
  const signOut = () => void supabase?.auth.signOut({ scope: 'local' });

  return (
    <Screen contentClassName="gap-5.5">
      {profileState.status === 'loading' ? <ProfileHeaderSkeleton /> : null}
      {profileState.status === 'ready' ? (
        <>
          <ProfileHeader profile={profileState.profile} />
          <View className="gap-2.5">
            <SectionHeading title="Following" />
            <FollowingChips subunitIds={profileState.profile.following} />
          </View>
        </>
      ) : null}
      {profileState.status === 'missing' ? (
        <InfoBanner tone="warning" message="This account has no profile details yet." />
      ) : null}
      {profileState.status === 'failed' ? (
        <View accessibilityLiveRegion="polite" className="gap-2.5">
          <InfoBanner
            tone="warning"
            message="Your profile couldn’t be loaded. Check your connection and try again."
          />
          <AppButton label="Try again" variant="outline" size="md" onPress={profileState.retry} />
        </View>
      ) : null}
      <ProfileMenu
        showsNameInRankings={showsName}
        onShowsNameInRankingsChange={setShowsName}
        onSignOut={signOut}
      />
      {/* Temporary way into the admin side until there are roles and sign-in. */}
      <AppButton label="Open admin side" variant="outline" onPress={() => router.push('/admin')} />
    </Screen>
  );
}
