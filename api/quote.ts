/**
 * Deployable quote endpoint.
 *
 * The default export follows the Web Fetch signature used by Vercel Edge and
 * Netlify functions. A node style handler is exported as `nodeHandler` for
 * platforms that pass `req` and `res` instead.
 *
 * Nothing in this file reaches the browser bundle, so the email credentials
 * stay on the server.
 */

import { handleQuote } from '../server/quote-service.ts';

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { Allow: 'POST, OPTIONS' } });
  }

  if (request.method !== 'POST') {
    return Response.json(
      { ok: false, message: 'Use POST to submit a quote request.' },
      { status: 405 },
    );
  }

  const raw = await request.text();
  const clientKey =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';

  const result = await handleQuote(raw, clientKey);
  return Response.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

/** Node style entry point for platforms that do not use the Fetch signature. */
export async function nodeHandler(
  req: { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown },
  res: {
    status: (code: number) => { json: (body: unknown) => void };
  },
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Use POST to submit a quote request.' });
    return;
  }
  const forwarded = req.headers['x-forwarded-for'];
  const clientKey =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ?? 'unknown';
  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
  const result = await handleQuote(raw, clientKey);
  res.status(result.status).json(result.body);
}
