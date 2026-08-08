import type { Plugin, ViteDevServer, PreviewServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleQuote } from './quote-service.ts';

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 64 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function mount(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/quote', async (req, res, next) => {
    if (!req.url) return next();

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.setHeader('Allow', 'POST, OPTIONS');
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      send(res, 405, { ok: false, message: 'Use POST to submit a quote request.' });
      return;
    }

    try {
      const raw = await readBody(req);
      const forwarded = req.headers['x-forwarded-for'];
      const clientKey =
        (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ||
        req.socket.remoteAddress ||
        'local';
      const result = await handleQuote(raw, clientKey);
      send(res, result.status, result.body);
    } catch (error) {
      console.error('[quote] middleware error', error);
      send(res, 400, { ok: false, message: 'The request could not be read.' });
    }
  });
}

/**
 * Serves POST /api/quote during `npm run dev` and `npm run preview` so the
 * form is fully testable without deploying anything.
 */
export function quoteApiPlugin(): Plugin {
  return {
    name: 'portiva-quote-api',
    configureServer: mount,
    configurePreviewServer: mount,
  };
}
