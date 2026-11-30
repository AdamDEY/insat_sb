import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { HeroUINativeProvider } from 'heroui-native';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LiveSync } from '@/components/live-sync';
import { AdminRoleContext, useAdminRoleSource } from '@/hooks/useAdminRole';
import { useSession } from '@/hooks/useSession';
import { queryClient } from '@/lib/query-client';

// Held until we know whether someone is signed in, so the wrong screen never flashes.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { session, isLoading } = useSession();
  const isSignedIn = session !== null;
  const adminRole = useAdminRoleSource(session?.user.id);
  const isAdmin = adminRole.subunitId !== null;

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  if (isLoading) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <StatusBar style="dark" />
        <QueryClientProvider client={queryClient}>
          {isSignedIn ? <LiveSync /> : null}
          <AdminRoleContext value={adminRole}>
            {/*
             * Signing in or out flips the guards and the router moves to the first allowed screen.
             * Declare every new route here: an undeclared one is open to everybody. This only
             * guards navigation; row level security protects the data.
             */}
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Protected guard={isSignedIn}>
                <Stack.Screen name="(member)" />
                <Stack.Screen name="event/[id]" />
                <Stack.Screen name="call/[id]" />
                <Stack.Screen name="applications" />
              </Stack.Protected>
              <Stack.Protected guard={isSignedIn && isAdmin}>
                <Stack.Screen name="admin" />
              </Stack.Protected>
              <Stack.Protected guard={!isSignedIn}>
                {/* Where signed-out people start. A link to a guarded screen can stack a second
                    copy, so there's nothing to swipe back to. */}
                <Stack.Screen name="sign-in" options={{ gestureEnabled: false }} />
                <Stack.Screen name="sign-up" />
              </Stack.Protected>
            </Stack>
          </AdminRoleContext>
        </QueryClientProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
