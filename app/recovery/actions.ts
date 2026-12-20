'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  passwordFields,
  recoveryClient,
  recoveryEmail,
  recoveryOrigin,
  verifiedOwner,
} from '../../lib/auth/recovery';

async function sameOrigin() {
  const expected = recoveryOrigin();
  return !!expected && (await headers()).get('origin') === expected;
}

export async function requestRecovery(form: FormData) {
  if (!(await sameOrigin())) redirect('/recovery?state=unavailable');
  const email = recoveryEmail(form);
  if (!email) redirect('/recovery?state=email');
  const auth = await recoveryClient();
  if (!auth) redirect('/recovery?state=unavailable');
  try {
    // Use the configured Supabase Site URL. Never accept a destination from a form.
    await auth.client.auth.resetPasswordForEmail(email);
  } catch {
    /* Identical outward response for missing accounts and delivery errors. */
  }
  auth.commit('verifier');
  redirect('/recovery?state=requested');
}

export async function updatePassword(form: FormData) {
  if (!(await sameOrigin())) redirect('/recovery?state=expired');
  const auth = await recoveryClient();
  if (!auth?.hasSession || !(await verifiedOwner(auth.client))) redirect('/recovery?state=expired');
  const password = passwordFields(form);
  if (password.state !== 'valid') redirect(`/recovery?state=${password.state}`);
  let changed = false;
  try {
    const { data, error } = await auth.client.auth.updateUser({ password: password.value });
    changed = !error && !!data.user;
  } catch {
    /* Do not expose provider errors or the submitted values. */
  }
  if (!changed) redirect('/recovery?state=retry');
  try {
    await auth.client.auth.signOut({ scope: 'local' });
  } catch {
    /* Clear recovery cookies below. */
  }
  auth.commit('clear');
  redirect('/?state=password_updated');
}
