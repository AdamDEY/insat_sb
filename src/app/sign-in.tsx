import { router } from 'expo-router';
import { LinkButton, PressableFeedback } from 'heroui-native';
import { Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { FormField } from '@/components/form-field';
// import { LabelledDivider } from '@/components/labelled-divider';
import { OnboardingScreen } from '@/components/onboarding-screen';
import type { SignInDraft } from '@/types/auth';

/**
 * Screen 02 of the design. There's no authentication yet: "Sign in" just opens the feed, and the
 * password reset does nothing.
 */
export default function SignInScreen() {
  const [draft, setDraft] = useState<SignInDraft>({ email: '', password: '' });
  const setField = (field: keyof SignInDraft, value: string) =>
    setDraft((current) => ({ ...current, [field]: value }));

  return (
    <OnboardingScreen>
      <AppText variant="titleXl" accessibilityRole="header" className="mt-8">
        Welcome back
      </AppText>
      <AppText variant="lead" className="mt-2">
        Sign in to see what every subunit is running this week.
      </AppText>

      <View className="mt-8 gap-4">
        <FormField
          label="INSAT email"
          icon={Mail}
          value={draft.email}
          onChangeText={(email) => setField('email', email)}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          className="h-13"
          containerClassName="gap-2"
        />
        <FormField
          label="Password"
          icon={Lock}
          value={draft.password}
          onChangeText={(password) => setField('password', password)}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          className="h-13"
          containerClassName="gap-2"
        />
        {/* Negative margins keep a 44px target without adding to the design's spacing. */}
        <LinkButton className="-my-3 h-touch self-end">
          <LinkButton.Label className="font-ui text-label font-semibold text-accent">
            Forgot password?
          </LinkButton.Label>
        </LinkButton>
      </View>

      <AppButton label="Sign in" className="mt-7" onPress={() => router.dismissTo('/')} />

      {/* Third-party sign-in is hidden for now. Restore the divider's import with it.
      <View className="my-6">
        <LabelledDivider label="or" />
      </View>

      <View className="gap-3">
        <AppButton label="Continue with Google" variant="outline" size="md" />
        <AppButton label="Continue with IEEE account" variant="outline" size="md" />
      </View>
      */}

      <PressableFeedback
        accessibilityRole="button"
        onPress={() => router.push('/admin')}
        className="mt-4 min-h-touch items-center justify-center rounded-control bg-fill-subtle px-3 py-2">
        <AppText variant="meta" className="text-center font-medium text-ink-secondary">
          Admins use the same sign-in. Prototype: open the secretary view
        </AppText>
      </PressableFeedback>

      <View className="mt-auto flex-row flex-wrap items-center justify-center gap-1 pt-4">
        <AppText>New to the branch?</AppText>
        <LinkButton className="-my-3 h-touch" onPress={() => router.push('/sign-up')}>
          <LinkButton.Label className="font-ui text-body font-semibold text-accent">
            Create an account
          </LinkButton.Label>
        </LinkButton>
      </View>
    </OnboardingScreen>
  );
}
