/**
 * Deployable quote endpoint.
 *
 * Hosts disagree about what a function looks like. Vercel and Netlify node
 * functions may call this as `(request, response)` in the classic node style,
 * while edge runtimes call it with a single Web `Request` and expect a
 * `Response` back. The default export detects which one it was given, so the
 * same file works on both with no configuration.
 *
 * Nothing in this file reaches the browser bundle, so the email credentials
 * stay on the server.
 */

import { handleQuote } from '../server/quote-service';

type NodeResponse = {
  status: (code: number) => NodeResponse;
  json: (body: unknown) => unknown;
  setHeader?: (name: string, value: string) => unknown;
};

type NodeRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  on?: (event: string, listener: (chunk?: unknown) => void) => unknown;
};

function isNodeResponse(value: unknown): value is NodeResponse {
  return typeof (value as NodeResponse | undefined)?.status === 'function';
}

function clientKeyFromHeaders(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers['x-forwarded-for'] ?? headers['x-real-ip'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0]?.trim() || 'unknown';
}

/** Reads the body whether the host parsed it, passed a string, or left a stream. */
async function readNodeBody(request: NodeRequest): Promise<string> {
  if (typeof request.body === 'string') return request.body;
  if (request.body && typeof request.body === 'object') return JSON.stringify(request.body);
  if (typeof request.on !== 'function') return '';

  return new Promise<string>((resolve, reject) => {
    let data = '';
    request.on?.('data', (chunk) => {
      data += String(chunk);
      if (data.length > 64 * 1024) reject(new Error('Request body too large'));
    });
    request.on?.('end', () => resolve(data));
    request.on?.('error', () => reject(new Error('Request stream failed')));
  });
}

export default async function handler(
  request: Request | NodeRequest,
  response?: NodeResponse,
): Promise<Response | void> {
  /* ------------------------------------------------- node style host */
  if (isNodeResponse(response)) {
    const nodeRequest = request as NodeRequest;
    response.setHeader?.('Cache-Control', 'no-store');

    if (nodeRequest.method === 'OPTIONS') {
      response.status(204).json(null);
      return;
    }
    if (nodeRequest.method !== 'POST') {
      response.status(405).json({ ok: false, message: 'Use POST to submit a quote request.' });
      return;
    }

    const raw = await readNodeBody(nodeRequest).catch(() => '');
    const result = await handleQuote(raw, clientKeyFromHeaders(nodeRequest.headers));
    response.status(result.status).json(result.body);
    return;
  }

  /* ---------------------------------------------- web standard host */
  const webRequest = request as Request;

  if (webRequest.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { Allow: 'POST, OPTIONS' } });
  }
  if (webRequest.method !== 'POST') {
    return Response.json(
      { ok: false, message: 'Use POST to submit a quote request.' },
      { status: 405 },
    );
  }

  const raw = await webRequest.text();
  const clientKey =
    webRequest.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    webRequest.headers.get('x-real-ip') ??
    'unknown';

  const result = await handleQuote(raw, clientKey);
  return Response.json(result.body, {
    status: result.status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
