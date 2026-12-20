import { strict as assert } from 'node:assert';
import test from 'node:test';
import {
  recoveryWithCookies,
  recoveryCode,
  recoveryEmail,
  recoveryOrigin,
  passwordFields,
  exchangeRecovery,
  verifiedOwner,
} from '../lib/auth/recovery';

// Local-only synthetic fixtures. No real account, storage, message, or provider.
const code = '11111111-1111-4111-8111-111111111111';
const origin = 'https://tracker.invalid';
const config = { url: 'https://auth.invalid', key: 'synthetic-publishable' };
const testEmail = 'reader@example.invalid';

test('recovery accepts one bounded opaque code and a fixed configured site', () => {
  assert.equal(recoveryCode(code), code);
  for (const invalid of [
    [code],
    null,
    '',
    '/inbox',
    code + '&next=https://attacker.invalid',
    'x'.repeat(513),
    code + '\n',
  ]) {
    assert.equal(recoveryCode(invalid), null);
  }
  assert.equal(recoveryOrigin(origin + '/'), origin);
  assert.equal(recoveryOrigin('http://localhost:3000'), 'http://localhost:3000');
  for (const invalid of [
    '',
    'https://someone:secret@tracker.invalid',
    'http://tracker.invalid',
    origin + '/reset',
    origin + '?redirect=elsewhere',
    'javascript:alert(1)',
  ]) {
    assert.equal(recoveryOrigin(invalid), null);
  }
});

test('recovery forms reject repeated fields and preserve exact passwords without trimming', () => {
  const form = new FormData();
  assert.equal(recoveryEmail(form), null);
  for (const invalid of ['a@', 'bad @example.invalid', 'a@b\nc.invalid', 'a'.repeat(255) + '@example.invalid']) {
    form.set('email', invalid);
    assert.equal(recoveryEmail(form), null);
  }
  form.set('email', ' ' + testEmail + ' ');
  assert.equal(recoveryEmail(form), testEmail);
  form.append('email', testEmail);
  assert.equal(recoveryEmail(form), null);
  for (const invalid of ['123', ' '.repeat(9), 'x'.repeat(1025)]) {
    form.set('password', invalid);
    form.set('confirm', invalid);
    assert.deepEqual(passwordFields(form), { state: 'invalid' });
  }
  const value = '  synthetic fixture  ';
  form.set('password', value);
  form.set('confirm', value.trim());
  assert.deepEqual(passwordFields(form), { state: 'mismatch' });
  form.set('confirm', value);
  assert.deepEqual(passwordFields(form), { state: 'valid', value });
  form.append('confirm', value);
  assert.deepEqual(passwordFields(form), { state: 'mismatch' });
});

test('callback rejects malformed queries, wrong purpose, nonmembers, changed identities and service failures', async () => {
  let exchanges = 0;
  let purpose = 'recovery',
    identity = 'account',
    member = true;
  const client = {
    auth: {
      async exchangeCodeForSession() {
        exchanges++;
        return { data: { redirectType: purpose, session: {}, user: { id: 'account' } }, error: null };
      },
      async getUser() {
        return { data: { user: { id: identity } }, error: null };
      },
    },
    async rpc(name: string) {
      assert.equal(name, 'is_tracker_member');
      return { data: member, error: null };
    },
  } as unknown as Parameters<typeof exchangeRecovery>[0];
  const query = new URLSearchParams({ code });
  for (const raw of ['', 'code=bad', 'code=' + code + '&error=failed', 'code=' + code + '&code=' + code]) {
    assert.equal(await exchangeRecovery(client, new URLSearchParams(raw)), false);
  }
  assert.equal(exchanges, 0);
  assert.equal(await exchangeRecovery(client, query), true);
  purpose = 'signup';
  assert.equal(await exchangeRecovery(client, query), false);
  purpose = 'recovery';
  identity = 'other';
  assert.equal(await exchangeRecovery(client, query), false);
  identity = 'account';
  member = false;
  assert.equal(await exchangeRecovery(client, query), false);
  client.auth.getUser = async () => {
    throw new Error('SYNTHETIC_PROVIDER_FAILURE');
  };
  assert.equal(await exchangeRecovery(client, query), false);
});

test('the installed SDK exchanges a same-browser reset only, keeping the ordinary session isolated', async (t) => {
  const requests: string[] = [];
  const account = { id: code, email: testEmail, aud: 'authenticated' };
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    assert.equal(url.origin, config.url);
    requests.push(url.pathname);
    if (url.pathname === '/auth/v1/recover') {
      const body = JSON.parse(String(init?.body));
      assert.equal(body.email, testEmail);
      assert.ok(body.code_challenge);
      assert.equal(url.searchParams.has('redirect_to'), false);
      return Response.json({});
    }
    if (url.pathname === '/auth/v1/token') {
      assert.equal(url.searchParams.get('grant_type'), 'pkce');
      const body = JSON.parse(String(init?.body));
      assert.ok(body.code_verifier);
      assert.equal(body.auth_code, code);
      return Response.json({
        access_token: 'synthetic-only',
        refresh_token: 'synthetic-only',
        expires_in: 3600,
        token_type: 'bearer',
        user: account,
      });
    }
    if (url.pathname === '/auth/v1/user') return Response.json(account);
    if (url.pathname === '/rest/v1/rpc/is_tracker_member') return Response.json(true);
    throw new Error('Unexpected request in fixture');
  });
  const values = new Map([['sb-auth-auth-token', 'unrelated']]);
  const jar: Parameters<typeof recoveryWithCookies>[2] = {
    getAll: () => Array.from(values, ([name, value]) => ({ name, value })),
    set(name, value, options) {
      assert.ok(name.startsWith('__Secure-opptrack-recovery'));
      assert.equal(options.secure, true);
      assert.equal(options.httpOnly, true);
      assert.equal(options.sameSite, 'lax');
      assert.equal(options.path, '/recovery');
      assert.equal(options.maxAge, !value ? 0 : name.includes('verifier') ? 3600 : 900);
      if (value) values.set(name, value);
      else values.delete(name);
    },
  };
  const fresh = () => recoveryWithCookies(config, origin, jar);
  const request = fresh();
  assert.equal(request.hasSession, false);
  assert.equal((await request.client.auth.resetPasswordForEmail(testEmail)).error, null);
  request.commit('verifier');
  assert.ok([...values.keys()].some((name) => name.endsWith('-code-verifier')));
  const callback = fresh();
  const wrongBrowser = recoveryWithCookies(config, origin, { getAll: () => [], set: () => assert.fail() });
  assert.equal(await exchangeRecovery(wrongBrowser.client, new URLSearchParams({ code })), false);
  assert.deepEqual(requests, ['/auth/v1/recover']);
  assert.equal(await exchangeRecovery(callback.client, new URLSearchParams({ code })), true);
  assert.equal(fresh().hasSession, false);
  callback.commit('session');
  assert.equal(
    [...values.keys()].some((name) => name.endsWith('-code-verifier')),
    false,
  );
  const password = fresh();
  assert.equal(password.hasSession, true);
  assert.equal(await verifiedOwner(password.client), true);
  password.commit('clear');
  assert.deepEqual([...values], [['sb-auth-auth-token', 'unrelated']]);
  assert.equal(fresh().hasSession, false);
});
