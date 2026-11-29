import { useState } from 'react';

import { toSignUpCredentials } from '@/lib/sign-up';
import { supabase, UNCONFIGURED_MESSAGE } from '@/lib/supabase';
import type { SignUpDraft } from '@/types/auth';

type SignUpResult = 'signedIn' | 'needsConfirmation' | 'failed';

/** Sends a sign-up to Supabase and tracks its progress. */
export function useSignUp() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failure, setFailure] = useState<string>();

  async function signUp(draft: SignUpDraft): Promise<SignUpResult> {
    if (!supabase) {
      setFailure(UNCONFIGURED_MESSAGE);
      return 'failed';
    }

    setIsSubmitting(true);
    setFailure(undefined);
    const { data, error } = await supabase.auth.signUp(toSignUpCredentials(draft));
    setIsSubmitting(false);

    if (error) {
      setFailure(error.message);
      return 'failed';
    }

    // No session means the project asks people to confirm their email first.
    return data.session ? 'signedIn' : 'needsConfirmation';
  }

  return { signUp, isSubmitting, failure };
}
