import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { SubunitMosaic } from '@/components/subunit-mosaic';

// The design reserves 64 above and 32 below on a 390×844 frame.
const MIN_TOP_INSET = 64;
const TOP_GAP = 8;
const MIN_BOTTOM_INSET = 32;

/** Screen 01 of the design: where signed-out people start. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  return (
    <View className="flex-1 bg-navy-900">
      {isFocused ? <StatusBar style="light" /> : null}
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerClassName="grow px-6"
        contentContainerStyle={{
          paddingTop: Math.max(MIN_TOP_INSET, insets.top + TOP_GAP),
          paddingBottom: Math.max(MIN_BOTTOM_INSET, insets.bottom),
        }}>
        <View accessible className="flex-row items-center gap-2.5">
          <View className="size-10 items-center justify-center rounded-small bg-accent">
            <AppText className="font-display text-[15px] font-bold tracking-[0.5px] text-on-navy">
              IEEE
            </AppText>
          </View>
          <View>
            <AppText className="font-display text-[17px] font-bold text-on-navy">
              IEEE INSAT
            </AppText>
            <AppText variant="small" className="text-on-navy-muted">
              Student Branch
            </AppText>
          </View>
        </View>

        <View className="mt-14">
          <SubunitMosaic />
        </View>

        <AppText variant="hero" accessibilityRole="header" className="mt-12 text-on-navy">
          {'Eight communities.\nOne student branch.'}
        </AppText>
        <AppText variant="lead" className="mt-3.5 text-on-navy-body">
          Every workshop, hackathon, gathering and achievement from all IEEE INSAT subunits, in one
          feed. Register, get your ticket, scan in.
        </AppText>

        <View className="mt-auto gap-3 pt-6">
          <AppButton
            label="Create my account"
            variant="onDark"
            onPress={() => router.push('/sign-up')}
          />
          <AppButton
            label="I already have an account"
            variant="outlineOnDark"
            onPress={() => router.push('/sign-in')}
          />
          <AppText variant="small" className="mt-1.5 text-center text-on-navy-muted">
            Open to all INSAT students
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}
