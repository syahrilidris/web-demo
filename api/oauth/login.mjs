// Sign-in for Vercel.
// - OpenMage configured: adds the consumer credentials on the server and forwards the request.
// - Not configured: accepts the demo accounts below, which only open the sample-data panels.
import { randomUUID } from 'node:crypto';

// Public on purpose. These protect nothing: never reuse them on a real system.
const DEMO_ACCOUNTS = {
  student: { password: 'Student#2026', user_type: 'customer', user_id: 'demo-student' },
  admission: { password: 'Admission#2026', user_type: 'admin', admin_id: 'demo-admission' },
};

const json = (status, message) =>
  Response.json({ success: false, message }, { status, headers: { 'cache-control': 'no-store' } });

async function demoLogin(request) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? '').trim().toLowerCase();
  const account = Object.hasOwn(DEMO_ACCOUNTS, username) ? DEMO_ACCOUNTS[username] : null;
  if (!account || account.password !== body.password) {
    return json(401, 'Incorrect username or password.');
  }

  const { password, ...profile } = account;
  return Response.json(
    {
      success: true,
      data: {
        oauth_token: `demo-${randomUUID()}`,
        oauth_token_secret: `demo-${randomUUID()}`,
        oauth_verifier: 'demo',
        ...profile,
      },
    },
    { headers: { 'cache-control': 'no-store' } },
  );
}

export async function POST(request) {
  const { OPENMAGE_URL, OPENMAGE_CONSUMER_KEY: key, OPENMAGE_CONSUMER_SECRET: secret } = process.env;
  if (!OPENMAGE_URL && !key && !secret) return demoLogin(request);
  if (!OPENMAGE_URL || !key || !secret) {
    return json(503, 'Sign-in is not configured on this server yet.');
  }

  try {
    const upstream = await fetch(new URL('/oauth/login', OPENMAGE_URL), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64'),
      },
      body: await request.text(),
      signal: AbortSignal.timeout(9000),
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') ?? 'application/json',
        'cache-control': 'no-store',
      },
    });
  } catch {
    return json(502, 'Could not reach the sign-in server.');
  }
}
