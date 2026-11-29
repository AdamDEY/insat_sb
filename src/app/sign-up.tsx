import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConsentCheckbox } from '@/components/consent-checkbox';
import { FormField } from '@/components/form-field';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { SelectField } from '@/components/select-field';
import { SubunitToggleGroup } from '@/components/subunit-toggle-group';
import {
  EMPTY_SIGN_UP,
  INTEREST_SUBUNIT_IDS,
  STUDY_FIELD_OPTIONS,
  STUDY_YEAR_OPTIONS,
} from '@/data/sign-up';
import type { SignUpDraft } from '@/types/auth';

const INPUT_CLASS = 'h-12';

/**
 * Screen 03 of the design. No account is created yet: the button opens the feed. Only the consent
 * is required, since the design states no other rules.
 */
export default function SignUpScreen() {
  const [draft, setDraft] = useState(EMPTY_SIGN_UP);
  const setField = <K extends keyof SignUpDraft>(field: K, value: SignUpDraft[K]) =>
    setDraft((current) => ({ ...current, [field]: value }));
  const openFeed = () => {
    // Drops sign in from underneath, so the feed can't be swiped back to it.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/');
  };

  return (
    <OnboardingScreen
      headerAccessory={
        <AppText variant="label" className="font-medium text-muted">
          Step 1 of 1
        </AppText>
      }>
      <AppText variant="titleL" accessibilityRole="header" className="mt-6">
        Join the branch
      </AppText>
      <AppText className="mt-1.5">One account for every subunit. Takes a minute.</AppText>

      <View className="mt-6 gap-3.5">
        <FormField
          label="Full name"
          value={draft.fullName}
          onChangeText={(fullName) => setField('fullName', fullName)}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          className={INPUT_CLASS}
        />
        <FormField
          label="INSAT email"
          value={draft.email}
          onChangeText={(email) => setField('email', email)}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          className={INPUT_CLASS}
        />
        <View className="flex-row gap-3">
          <SelectField
            label="Field"
            options={STUDY_FIELD_OPTIONS}
            value={draft.field}
            onChange={(field) => setField('field', field)}
            containerClassName="flex-1"
            triggerClassName={INPUT_CLASS}
          />
          <SelectField
            label="Year"
            options={STUDY_YEAR_OPTIONS}
            value={draft.year}
            onChange={(year) => setField('year', year)}
            containerClassName="flex-1"
            triggerClassName={INPUT_CLASS}
          />
        </View>
        <FormField
          label="IEEE member number"
          hint="Optional · unlocks the verified member badge"
          placeholder="e.g. 98765432"
          value={draft.ieeeNumber}
          onChangeText={(ieeeNumber) => setField('ieeeNumber', ieeeNumber)}
          keyboardType="number-pad"
          className={INPUT_CLASS}
        />
        <FormField
          label="Password"
          value={draft.password}
          onChangeText={(password) => setField('password', password)}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          className={INPUT_CLASS}
        />
      </View>

      <View className="mt-5.5 gap-1">
        <AppText variant="cardTitle" accessibilityRole="header" className="font-bold">
          Subunits you care about
        </AppText>
        <AppText variant="label" className="font-normal text-muted">
          You get priority alerts from these. The feed still shows the whole branch.
        </AppText>
        <View className="mt-2">
          <SubunitToggleGroup
            accessibilityLabel="Subunits you care about"
            subunitIds={INTEREST_SUBUNIT_IDS}
            selected={draft.interestIds}
            onChange={(interestIds) => setField('interestIds', interestIds)}
          />
        </View>
      </View>

      <View className="mt-5">
        <ConsentCheckbox
          label="I agree that my event check-ins and check-outs are recorded and used, transparently, for branch rankings such as TSYP selection."
          isSelected={draft.hasConsented}
          onSelectedChange={(hasConsented) => setField('hasConsented', hasConsented)}
        />
      </View>

      <View className="mt-auto pt-6">
        <AppButton
          label="Create account"
          isDisabled={!draft.hasConsented}
          onPress={openFeed}
        />
      </View>
    </OnboardingScreen>
  );
}
