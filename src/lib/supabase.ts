import 'expo-sqlite/localStorage/install';

import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Public by design: row level security protects the data. Never put a secret key in the app.
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** `null` until both variables are set in `.env.local`; nobody can sign in without them. */
export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          storage: localStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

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
