import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { publicSupabaseConfig } from '../supabase/config';

export function recoveryCode(value: unknown): string | null {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{16,512}$/.test(value) ? value : null;
}

export function recoveryOrigin(value = process.env.APP_URL): string | null {
  try {
    const url = new URL(value || '');
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return null;
    if (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))
    )
      return url.origin;
  } catch {
    /* Invalid deployment configuration. */
  }
  return null;
}

export function recoveryEmail(form: FormData): string | null {
  const values = form.getAll('email');
  if (values.length !== 1 || typeof values[0] !== 'string') return null;
  const email = values[0].trim();
  return email.length <= 254 && /^[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+$/.test(email)
    ? email
    : null;
}

export function passwordFields(form: FormData) {
  const values = form.getAll('password'),
    confirmation = form.getAll('confirm');
  const value = values[0];
  if (
    values.length !== 1 ||
    typeof value !== 'string' ||
    value.length < 8 ||
    value.length > 1024 ||
    !value.trim()
  ) {
    return { state: 'invalid' as const };
  }
  if (confirmation.length !== 1 || value !== confirmation[0]) return { state: 'mismatch' as const };
  return { state: 'valid' as const, value };
}

// Recovery is a distinct PKCE flow. Never read or overwrite the ordinary sign-in
// cookies. Stage SDK writes until the callback has verified both purpose and owner.
export async function recoveryClient() {
  const config = publicSupabaseConfig();
  const origin = recoveryOrigin();
  if (!origin || !config) return null;
  return recoveryWithCookies(config, origin, await cookies());
}

type CookieOptions = { path: string; httpOnly: true; secure: boolean; sameSite: 'lax'; maxAge: number };
type CookieJar = {
  getAll(): Array<{ name: string; value: string }>;
  set(name: string, value: string, options: CookieOptions): void;
};

export function recoveryWithCookies(config: { url: string; key: string }, origin: string, jar: CookieJar) {
  const secure = origin.startsWith('https:');
  const prefix = secure ? '__Secure-opptrack-recovery' : 'opptrack-recovery';
  const belongs = (name: string) =>
    name === prefix || name.startsWith(prefix + '.') || name.startsWith(prefix + '-');
  const original = jar.getAll().filter((item) => belongs(item.name));
  const pending = new Map<string, string>();
  const client = createServerClient(config.url, config.key, {
    cookieOptions: { name: prefix },
    cookies: {
      getAll: () => original,
      setAll: (updates) => {
        for (const { name, value, options } of updates) {
          if (belongs(name)) pending.set(name, options.maxAge === 0 ? '' : value);
        }
      },
    },
  });
  // Only call from a server action or route handler. A new request replaces
  // the previous verifier. A successful exchange replaces it with a short session.
  function commit(phase: 'verifier' | 'session' | 'clear') {
    const names = new Set([...original.map((item) => item.name), ...pending.keys()]);
    for (const name of names) {
      const verifier = name.startsWith(prefix + '-');
      const retain = phase === 'verifier' ? verifier : phase === 'session' && !verifier;
      const value = retain ? pending.get(name) || '' : '';
      jar.set(name, value, {
        secure,
        path: '/recovery',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: !value ? 0 : verifier ? 3600 : 900,
      });
    }
  }
  return {
    client,
    commit,
    hasSession: original.some((item) => item.name === prefix || item.name.startsWith(prefix + '.')),
  };
}

type RecoveryClient = NonNullable<Awaited<ReturnType<typeof recoveryClient>>>['client'];

export async function verifiedOwner(client: RecoveryClient, expectedId?: string): Promise<boolean> {
  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user?.id || (expectedId !== undefined && expectedId !== data.user.id)) return false;
    const member = await client.rpc('is_tracker_member');
    return !member.error && member.data === true;
  } catch {
    return false;
  }
}

export async function exchangeRecovery(client: RecoveryClient, query: URLSearchParams): Promise<boolean> {
  const code = recoveryCode(query.get('code'));
  if (!code || query.getAll('code').length !== 1 || query.has('error') || query.has('error_code')) return false;
  try {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    // The SDK includes redirectType at runtime but omits it from AuthTokenResponse.
    if (error || !data.session || !data.user?.id || !('redirectType' in data) || data.redirectType !== 'recovery')
      return false;
    return await verifiedOwner(client, data.user.id);
  } catch {
    return false;
  }
}
