import { NextResponse } from 'next/server';
import { exchangeRecovery, recoveryClient, recoveryOrigin } from '../../../lib/auth/recovery';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const origin = recoveryOrigin();
  const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' };
  if (!origin) return new Response('Account recovery is unavailable.', { status: 503, headers });
  const auth = await recoveryClient();
  const accepted = auth && (await exchangeRecovery(auth.client, new URL(request.url).searchParams));
  // A bad or expired URL cannot replace an in-progress session.
  if (accepted) auth.commit('session');
  const destination = accepted ? '/recovery?state=new' : '/recovery?state=expired';
  return NextResponse.redirect(new URL(destination, origin), { status: 303, headers });
}
