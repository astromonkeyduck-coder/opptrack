import Link from 'next/link';
import { redirect } from 'next/navigation';
import { publicSupabaseConfig } from '../lib/supabase/config';
import { recoveryCode } from '../lib/auth/recovery';
import { trackerSession } from '../lib/auth/session';
import { AuthLayout } from './components/auth-layout';
import { PasswordField } from './components/password-field';
import { Arrow } from './components/brand';
import { signIn } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { referrer: 'no-referrer' };
const messages: Record<string, string> = {
  invalid_login: 'The email or password didn’t match. Please try again.',
  not_allowed: 'This account doesn’t have access to this private tracker yet.',
  database_unavailable: 'Your inbox is temporarily unavailable. Please try again in a moment.',
  auth_unavailable: 'We couldn’t connect to sign-in. Please try again in a moment.',
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; code?: string | string[]; error?: string; error_code?: string }>;
}) {
  const { state, code, error, error_code } = await searchParams;
  if (error !== undefined || error_code !== undefined) redirect('/recovery?state=expired');
  // Supabase sends recovery links to the configured site root. Keep the destination fixed.
  if (code !== undefined) {
    const validCode = recoveryCode(code);
    if (!validCode) redirect('/recovery?state=expired');
    redirect('/recovery/callback?code=' + encodeURIComponent(validCode));
  }
  const configured = Boolean(publicSupabaseConfig());
  const session = configured ? await trackerSession() : null;
  if (session?.state === 'ready') redirect('/inbox');
  const key = (typeof state === 'string' && state) || session?.state || '';
  const notice = Object.hasOwn(messages, key) ? messages[key] : null;
  return (
    <AuthLayout
      title={configured ? 'Welcome back' : 'Set up your inbox'}
      subtitle={
        configured
          ? 'Sign in to find events, track deadlines, and review your saved opportunities.'
          : 'Connect the tracker to start collecting.'
      }
    >
      {notice && (
        <p role="alert" className="notice">
          {notice}
        </p>
      )}
      {state === 'password_updated' && (
        <p role="status" className="notice success">
          Password updated. Sign in with your new password.
        </p>
      )}
      {configured ? (
        <form action={signIn} className="stack auth-form">
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              required
              maxLength={254}
            />
          </label>
          <PasswordField />
          <button type="submit" className="button-primary">
            Sign in <Arrow />
          </button>
        </form>
      ) : (
        <div className="auth-setup">
          <p>
            Supabase is not configured. Add the three Supabase values and Trigger development key to{' '}
            <code>.env.local</code>, then restart the app. Follow the runbook to apply migrations and grant your
            existing account access.
          </p>
          <p className="form-help">No opportunities have been loaded.</p>
        </div>
      )}
      <div className="auth-preview">
        <Link href="/preview">
          Explore with sample events <Arrow />
        </Link>
      </div>
      <p className="auth-note">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
        </svg>
        Private tracker · Calendar additions need your approval
      </p>
    </AuthLayout>
  );
}
