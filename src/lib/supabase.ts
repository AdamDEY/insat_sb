import 'expo-sqlite/localStorage/install';

import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Public by design: row level security protects the data. Never put a secret key in the app.
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// supabase-js's own default, named here so the app can tell whether a sign-in is saved.
const storageKey = url ? `sb-${new URL(url).hostname.split('.')[0]}-auth-token` : '';

/** `null` until both variables are set in `.env.local`; nobody can sign in without them. */
export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          storage: localStorage,
          storageKey,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

/**
 * The account saved on this phone, even when its session can't be renewed because there's no
 * connection. `undefined` once signed out: Supabase removes the saved session then.
 */
export function getSavedUserId(): string | undefined {
  try {
    const saved = localStorage.getItem(storageKey);

    return saved ? (JSON.parse(saved) as { user?: { id?: string } }).user?.id : undefined;
  } catch {
    return undefined;
  }
}

export const UNCONFIGURED_MESSAGE =
  'Supabase isn’t configured. Add its URL and publishable key to .env.local.';

// Tokens only refresh while the app is in the foreground.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase?.auth.startAutoRefresh();
  } else {
    supabase?.auth.stopAutoRefresh();
  }
});
