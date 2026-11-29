import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { BadgeGrid } from '@/components/badge-grid';
import { FollowingChips } from '@/components/following-chips';
import { ProfileHeader } from '@/components/profile-header';
import { ProfileMenu } from '@/components/profile-menu';
import { Screen } from '@/components/screen';
import { SectionHeading } from '@/components/section-heading';
import { PROFILE } from '@/data/profile';
import { supabase } from '@/lib/supabase';

/** Screen 11 of the design. */
export default function ProfileScreen() {
  const [showsName, setShowsName] = useState(PROFILE.showsNameInRankings);

  // This device only. Ending the session sends the root layout to sign in and drops the history.
  const signOut = () => void supabase?.auth.signOut({ scope: 'local' });

  return (
    <Screen contentClassName="gap-5.5">
      <ProfileHeader profile={PROFILE} />
      <View className="gap-2.5">
        <SectionHeading title="Badges" />
        <BadgeGrid badges={PROFILE.badges} />
      </View>
      <View className="gap-2.5">
        <SectionHeading title="Following" />
        <FollowingChips subunitIds={PROFILE.following} />
      </View>
      <ProfileMenu
        applicationsUnderReview={PROFILE.applicationsUnderReview}
        certificatesAvailable={PROFILE.certificatesAvailable}
        showsNameInRankings={showsName}
        onShowsNameInRankingsChange={setShowsName}
        onSignOut={signOut}
      />
      {/* Temporary way into the admin side until there are roles and sign-in. */}
      <AppButton label="Open admin side" variant="outline" onPress={() => router.push('/admin')} />
    </Screen>
  );
}
