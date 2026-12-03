import { router, useFocusEffect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { FailureBanner } from '@/components/failure-banner';
import { FollowingChips } from '@/components/following-chips';
import { InfoBanner } from '@/components/info-banner';
import { ProfileHeader } from '@/components/profile-header';
import { ProfileHeaderSkeleton } from '@/components/profile-header-skeleton';
import { ProfileMenu } from '@/components/profile-menu';
import { Screen } from '@/components/screen';
import { SectionHeading } from '@/components/section-heading';
import { useAction } from '@/hooks/useAction';
import { useAdminRole } from '@/hooks/useAdminRole';
import { useMyApplications } from '@/hooks/useMyApplications';
import { useProfile } from '@/hooks/useProfile';
import { deleteAccount } from '@/lib/profile-api';
import { supabase } from '@/lib/supabase';

// Checked by the database too. The SB board role can't be given again from the app.
const ADMIN_NOTICE =
  'Admins can’t delete their account. Ask the SB board admin to remove your admin access first.';
const SB_ADMIN_NOTICE = 'The SB board admin account can’t be deleted from the app.';

/** Screen 11 of the design. Badges and certificates return once they have data. */
export default function ProfileScreen() {
  const profileState = useProfile();
  const { subunitId: adminSubunitId, refresh: refreshAdminRole } = useAdminRole();
  // Picks up access given or removed since the app opened.
  useFocusEffect(refreshAdminRole);
  const { data: applications } = useMyApplications();

  // This device only. Ending the session sends the root layout to sign in and drops the history.
  const signOut = () => void supabase?.auth.signOut({ scope: 'local' });

  const { run, isBusy, failure } = useAction([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string>();

  const askToDelete = () => {
    if (adminSubunitId) setAdminNotice(adminSubunitId === 'sb' ? SB_ADMIN_NOTICE : ADMIN_NOTICE);
    else setIsConfirming(true);
  };

  const confirmDelete = async () => {
    setIsConfirming(false);
    // Signing out clears the cache and the saved tickets, then sends the app to the welcome screen.
    if (await run(deleteAccount)) signOut();
  };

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
        applicationsUnderReview={
          applications?.filter((item) => item.status === 'under_review').length ?? 0
        }
        onApplicationsPress={() => router.push('/applications')}
        onSignOut={signOut}
        onDeleteAccount={isBusy ? () => {} : askToDelete}
      />
      <FailureBanner message={failure ?? adminNotice} />
      {adminSubunitId ? (
        <AppButton label="Open admin side" variant="outline" onPress={() => router.push('/admin')} />
      ) : null}
      <ConfirmDialog
        isOpen={isConfirming}
        title="Delete your account?"
        message="Your profile, tickets, registrations, points, applications and notifications are deleted for good. Seats you hold at upcoming events go to the waitlist. This can’t be undone."
        confirmLabel="Delete account"
        onCancel={() => setIsConfirming(false)}
        onConfirm={confirmDelete}
      />
    </Screen>
  );
}
