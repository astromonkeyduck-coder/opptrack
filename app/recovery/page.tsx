import Link from 'next/link';
import { AuthLayout } from '../components/auth-layout';
import { recoveryClient, verifiedOwner } from '../../lib/auth/recovery';
import { requestRecovery, updatePassword } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { referrer: 'no-referrer' };

export default async function Recovery({
  searchParams,
}: {
  searchParams: Promise<{ state?: string | string[] }>;
}) {
  const params = await searchParams;
  const state = typeof params.state === 'string' ? params.state : '';
  const auth = await recoveryClient();
  const changing = ['new', 'invalid', 'mismatch', 'retry'].includes(state);
  if (changing && auth?.hasSession && (await verifiedOwner(auth.client))) {
    const warning =
      state === 'mismatch'
        ? 'The two passwords didn’t match. Enter them again.'
        : state === 'invalid'
          ? 'Use at least eight characters.'
          : state === 'retry'
            ? 'The change couldn’t be confirmed. Try a different password or request a fresh link.'
            : '';
    return (
      <AuthLayout title="Choose a new password" subtitle="Use a unique password for your tracker.">
        {warning && (
          <p className="notice" role="alert">
            {warning}
          </p>
        )}
        <form action={updatePassword} className="stack auth-form">
          <label>
            New password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={1024}
            />
          </label>
          <label>
            Confirm password
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={1024}
            />
          </label>
          <p className="form-help">
            Use at least eight characters. After updating, sign in with the new password.
          </p>
          <button className="button-primary" type="submit">
            Update password
          </button>
        </form>
        <Link className="auth-back" href="/recovery">
          Request a fresh link
        </Link>
      </AuthLayout>
    );
  }
  const unavailable = !auth || state === 'unavailable';
  const warning = unavailable
    ? 'Recovery is unavailable right now. Please try again later.'
    : changing || state === 'expired'
      ? 'This reset link couldn’t be verified. Request a new one and open it in this browser.'
      : state === 'email'
        ? 'Enter a valid email address.'
        : '';
  return (
    <AuthLayout
      title={state === 'requested' ? 'Check your email' : 'Reset your password'}
      subtitle="Use the email address you signed up with."
    >
      {warning && (
        <p className="notice" role="alert">
          {warning}
        </p>
      )}
      {!unavailable &&
        (state === 'requested' ? (
          <>
            <p className="notice" role="status">
              If the account can receive a reset email, open the newest link in this browser on this device.
            </p>
            <p className="form-help">Check spam and allow a few minutes for delivery.</p>
            <Link className="auth-back" href="/recovery">
              Try another address
            </Link>
          </>
        ) : (
          <form className="stack auth-form" action={requestRecovery}>
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
            <button className="button-primary" type="submit">
              Send reset link
            </button>
            <p className="form-help">Open the newest email link in this browser on this device.</p>
          </form>
        ))}
      <Link href="/" className="auth-back">
        ← Back to sign in
      </Link>
    </AuthLayout>
  );
}
