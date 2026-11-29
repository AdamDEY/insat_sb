import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { ConsentCheckbox } from '@/components/consent-checkbox';
import { DateField } from '@/components/date-field';
import { FormField } from '@/components/form-field';
import { InfoBanner } from '@/components/info-banner';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { SelectField } from '@/components/select-field';
import { SubunitToggleGroup } from '@/components/subunit-toggle-group';
import {
  EMPTY_SIGN_UP,
  INTEREST_SUBUNIT_IDS,
  STUDY_FIELD_OPTIONS,
  STUDY_YEAR_OPTIONS,
} from '@/data/sign-up';
import { useSignUp } from '@/hooks/useSignUp';
import { getSignUpErrors } from '@/lib/sign-up';
import type { SignUpDraft } from '@/types/auth';

const INPUT_CLASS = 'h-12';
// Only where the date wheel starts; it isn't an age rule.
const TYPICAL_STUDENT_AGE = 20;

/**
 * Screen 03 of the design, with the name split in two and phone and birth date added.
 * Creates the account in Supabase.
 */
export default function SignUpScreen() {
  const [draft, setDraft] = useState(EMPTY_SIGN_UP);
  const setField = <K extends keyof SignUpDraft>(field: K, value: SignUpDraft[K]) =>
    setDraft((current) => ({ ...current, [field]: value }));
  const { signUp, isSubmitting, failure } = useSignUp();
  const [hasTried, setHasTried] = useState(false);
  const [isAwaitingConfirmation, setIsAwaitingConfirmation] = useState(false);
  // Quiet until the first attempt, then updated as the person fixes things.
  const errors = hasTried ? getSignUpErrors(draft) : {};
  const today = new Date();

  const submit = async () => {
    setHasTried(true);
    if (Object.keys(getSignUpErrors(draft)).length > 0) return;

    // With a session, the root layout leaves this screen by itself.
    const result = await signUp(draft);
    if (result === 'needsConfirmation') setIsAwaitingConfirmation(true);
  };

  if (isAwaitingConfirmation) {
    return (
      <OnboardingScreen>
        <AppText variant="titleL" accessibilityRole="header" className="mt-6">
          Check your email
        </AppText>
        <AppText className="mt-1.5">
          Open the confirmation link sent to {draft.email.trim()}, then sign in.
        </AppText>
        <View className="mt-auto pt-6">
          <AppButton label="Back to sign in" onPress={() => router.dismissTo('/sign-in')} />
        </View>
      </OnboardingScreen>
    );
  }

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
        <View className="flex-row gap-3">
          <FormField
            label="First name"
            value={draft.firstName}
            onChangeText={(firstName) => setField('firstName', firstName)}
            error={errors.firstName}
            autoCapitalize="words"
            autoComplete="given-name"
            textContentType="givenName"
            className={INPUT_CLASS}
            containerClassName="flex-1"
          />
          <FormField
            label="Last name"
            value={draft.lastName}
            onChangeText={(lastName) => setField('lastName', lastName)}
            error={errors.lastName}
            autoCapitalize="words"
            autoComplete="family-name"
            textContentType="familyName"
            className={INPUT_CLASS}
            containerClassName="flex-1"
          />
        </View>
        <FormField
          label="INSAT email"
          value={draft.email}
          onChangeText={(email) => setField('email', email)}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          className={INPUT_CLASS}
        />
        <FormField
          label="Phone number"
          value={draft.phone}
          onChangeText={(phone) => setField('phone', phone)}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          className={INPUT_CLASS}
        />
        <DateField
          label="Birth date"
          value={draft.birthDate}
          onChange={(birthDate) => setField('birthDate', birthDate)}
          initialDate={new Date(today.getFullYear() - TYPICAL_STUDENT_AGE, 0, 1)}
          maximumDate={today}
          error={errors.birthDate}
          triggerClassName={INPUT_CLASS}
        />
        <View className="flex-row gap-3">
          <SelectField
            label="Field"
            options={STUDY_FIELD_OPTIONS}
            value={draft.field}
            onChange={(field) => setField('field', field)}
            error={errors.field}
            containerClassName="flex-1"
            triggerClassName={INPUT_CLASS}
          />
          <SelectField
            label="Year"
            options={STUDY_YEAR_OPTIONS}
            value={draft.year}
            onChange={(year) => setField('year', year)}
            error={errors.year}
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
          error={errors.password}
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

      <View className="mt-auto gap-3 pt-6">
        {failure ? (
          <View accessibilityLiveRegion="polite">
            <InfoBanner tone="warning" message={failure} />
          </View>
        ) : null}
        {hasTried && Object.keys(errors).length > 0 ? (
          <View accessibilityLiveRegion="polite">
            <InfoBanner tone="warning" message="Check the highlighted fields above." />
          </View>
        ) : null}
        <AppButton
          label={isSubmitting ? 'Creating account…' : 'Create account'}
          isDisabled={!draft.hasConsented || isSubmitting}
          onPress={submit}
        />
      </View>
    </OnboardingScreen>
  );
}
