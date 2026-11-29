import { useState } from 'react';

import { supabase, UNCONFIGURED_MESSAGE } from '@/lib/supabase';
import type { SignInDraft } from '@/types/auth';

/** Signs in with Supabase and tracks its progress. */
export function useSignIn() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failure, setFailure] = useState<string>();

  async function signIn({ email, password }: SignInDraft) {
    if (!supabase) {
      setFailure(UNCONFIGURED_MESSAGE);
      return;
    }

    setIsSubmitting(true);
    setFailure(undefined);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setIsSubmitting(false);

    if (error) setFailure(error.message);
  }

  return { signIn, isSubmitting, failure };
}
