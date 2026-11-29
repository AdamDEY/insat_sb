import type { SignInDraft, SignInErrors } from '@/types/auth';

/**
 * Only checks that both fields are filled. The domain rule belongs to sign-up: Supabase decides
 * who may sign in, including accounts made in the dashboard.
 */
export function getSignInErrors(draft: SignInDraft): SignInErrors {
  const errors: SignInErrors = {};

  if (!draft.email.trim()) errors.email = 'Enter your email';
  if (!draft.password) errors.password = 'Enter your password';

  return errors;
}
