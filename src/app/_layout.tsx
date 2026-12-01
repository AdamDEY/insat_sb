import '../global.css';

import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { HeroUINativeProvider } from 'heroui-native';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LiveSync } from '@/components/live-sync';
import { AdminRoleContext, useAdminRoleSource } from '@/hooks/useAdminRole';
import { useSession } from '@/hooks/useSession';
import { UserIdContext } from '@/hooks/useUserId';
import { ticketPersistOptions } from '@/lib/offline-tickets';
import { queryClient } from '@/lib/query-client';

// Held until we know whether someone is signed in, so the wrong screen never flashes.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { userId, isLoading } = useSession();
  const isSignedIn = userId !== undefined;
  const adminRole = useAdminRoleSource(userId);
  const isAdmin = adminRole.subunitId !== null;

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  if (isLoading) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <StatusBar style="dark" />
        <PersistQueryClientProvider client={queryClient} persistOptions={ticketPersistOptions}>
          <UserIdContext value={userId}>
            {isSignedIn ? <LiveSync /> : null}
            <AdminRoleContext value={adminRole}>
              {/*
               * Signing in or out flips the guards and the router moves to the first allowed screen.
               * Declare every new route here: an undeclared one is open to everybody. This only
               * guards navigation; row level security protects the data.
               */}
              <Stack screenOptions={{ headerShown: false }}>
                {/* Named, because the router would otherwise pick a signed-out screen itself. */}
                <Stack.Protected guard={isSignedIn} redirectTo="/welcome">
                  <Stack.Screen name="(member)" />
                  <Stack.Screen name="event/[id]" />
                  <Stack.Screen name="ticket/[id]" />
                  <Stack.Screen name="call/[id]" />
                  <Stack.Screen name="applications" />
                  <Stack.Screen name="ranking" />
                  <Stack.Screen name="notifications" />
                </Stack.Protected>
                <Stack.Protected
                  guard={isSignedIn && isAdmin}
                  redirectTo={isSignedIn ? undefined : '/welcome'}>
                  <Stack.Screen name="admin" />
                </Stack.Protected>
                <Stack.Protected guard={!isSignedIn}>
                  {/* Where signed-out people start. A link to a guarded screen can stack a second
                      copy, so there's nothing to swipe back to. */}
                  <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="sign-in" />
                  <Stack.Screen name="sign-up" />
                </Stack.Protected>
              </Stack>
            </AdminRoleContext>
          </UserIdContext>
        </PersistQueryClientProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
