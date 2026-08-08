/**
 * Framework free quote handler.
 *
 * It is used by the Vite dev and preview middleware in `server/vite-api-plugin.ts`
 * and by the deployable function in `api/quote.ts`, so the behaviour is
 * identical locally and in production.
 *
 * Secrets are read from process.env only. Nothing here is ever bundled into
 * the browser build.
 */

import { emptyQuote, summariseQuote, validateQuote, estimateQuote, formatMoney } from '../src/shared/quote.ts';
import type { QuotePayload } from '../src/shared/quote.ts';

export type HandlerResult = {
  status: number;
  body: Record<string, unknown>;
};

const MAX_BODY_BYTES = 16 * 1024;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function coerce(input: unknown): QuotePayload {
  const source = (input ?? {}) as Record<string, unknown>;
  const output = { ...emptyQuote };
  for (const key of Object.keys(emptyQuote) as (keyof QuotePayload)[]) {
    const raw = source[key];
    output[key] = typeof raw === 'string' ? raw.slice(0, 1500).trim() : '';
  }
  return output;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildEmail(values: QuotePayload): { subject: string; text: string; html: string } {
  const estimate = estimateQuote(values);
  const rows: [string, string][] = [
    ['Full name', values.fullName],
    ['Email', values.email],
    ['Telephone', values.phone],
    ['Country of residence', values.countryOfResidence],
    ['Vehicle type', values.vehicleType],
    ['Preferred make', values.make || 'Not stated'],
    ['Preferred model', values.model || 'Not stated'],
    ['Preferred year', values.year || 'Not stated'],
    ['Maximum budget', values.budget || 'Not stated'],
    ['Origin country', values.originCountry],
    ['Destination country', values.destinationCountry],
    ['Destination port', values.destinationPort],
    ['Shipping method', values.shippingMethod],
    ['Vehicle of interest', values.referenceVehicle || 'None selected'],
    [
      'System estimate',
      estimate
        ? `${formatMoney(estimate.low)} to ${formatMoney(estimate.high)}, transit ${estimate.transitDays[0]} to ${estimate.transitDays[1]} days`
        : 'Not calculated',
    ],
    ['Message', values.message || 'None'],
  ];

  const text = rows.map(([label, value]) => `${label}: ${value}`).join('\n');
  const html = `<h2>New export quote request</h2><p>${escapeHtml(summariseQuote(values))}</p><table cellpadding="6" style="border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="border:1px solid #ddd"><strong>${escapeHtml(label)}</strong></td><td style="border:1px solid #ddd">${escapeHtml(value)}</td></tr>`,
    )
    .join('')}</table>`;

  return {
    subject: `Quote request from ${values.fullName} to ${values.destinationPort || 'unknown port'}`,
    text,
    html,
  };
}

async function deliver(values: QuotePayload): Promise<'sent' | 'logged'> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.QUOTE_TO_EMAIL;
  const from = process.env.QUOTE_FROM_EMAIL;
  const mail = buildEmail(values);

  if (!apiKey || !to || !from) {
    console.info(
      '[quote] Email delivery is not configured. Add RESEND_API_KEY, QUOTE_TO_EMAIL and QUOTE_FROM_EMAIL to enable it.',
    );
    console.info(`[quote] ${mail.subject}\n${mail.text}`);
    return 'logged';
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: to.split(',').map((address) => address.trim()),
      reply_to: values.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Email provider responded with ${response.status}. ${detail}`);
  }

  return 'sent';
}

export async function handleQuote(
  rawBody: string,
  clientKey: string,
): Promise<HandlerResult> {
  if (rawBody.length > MAX_BODY_BYTES) {
    return { status: 413, body: { ok: false, message: 'That request was too large.' } };
  }

  if (rateLimited(clientKey)) {
    return {
      status: 429,
      body: {
        ok: false,
        message: 'Too many requests from this connection. Please try again in a minute.',
      },
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody || '{}');
  } catch {
    return { status: 400, body: { ok: false, message: 'The request body was not valid JSON.' } };
  }

  const values = coerce(parsed);

  // Honeypot: a real visitor never fills a hidden field.
  if ((parsed as Record<string, unknown>)?.company) {
    return { status: 200, body: { ok: true, delivery: 'ignored' } };
  }

  const errors = validateQuote(values);
  if (Object.keys(errors).length > 0) {
    return {
      status: 422,
      body: { ok: false, message: 'Please check the highlighted fields.', errors },
    };
  }

  try {
    const delivery = await deliver(values);
    return {
      status: 200,
      body: {
        ok: true,
        delivery,
        message:
          delivery === 'sent'
            ? 'Your request has been sent. Our team will reply within one business day.'
            : 'Your request was received. Email delivery is not configured on this environment yet.',
      },
    };
  } catch (error) {
    console.error('[quote] delivery failed', error);
    return {
      status: 502,
      body: {
        ok: false,
        message:
          'We could not deliver your request just now. Please email quotes@portiva.example or try again shortly.',
      },
    };
  }
}
