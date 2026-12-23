// Sign-in proxy for Vercel. Does the job proxy.conf.mjs does locally: adds the
// OpenMage consumer credentials on the server so they never reach the browser.
const json = (status, message) =>
  Response.json({ success: false, message }, { status, headers: { 'cache-control': 'no-store' } });

export async function POST(request) {
  const { OPENMAGE_URL, OPENMAGE_CONSUMER_KEY: key, OPENMAGE_CONSUMER_SECRET: secret } = process.env;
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
