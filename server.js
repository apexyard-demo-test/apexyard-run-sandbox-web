import { createServer } from 'node:http';
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/calculator.js': ['calculator.js', 'text/javascript; charset=utf-8'],
};

function send(res, status, type, body) {
  res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff' });
  res.end(body);
}

export function createApp({ serviceUrl = 'http://localhost:3000', timeoutMs = 5000 } = {}) {
  return createServer(async (req, res) => {
    const plain = 'text/plain; charset=utf-8';
    if (req.method !== 'GET') return send(res, 405, plain, 'Method not allowed');
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      return send(res, 400, plain, 'Bad request');
    }

    if (url.pathname.startsWith('/api/')) {
      try {
        // Only the path and the query come from the request. The host comes from the setting.
        const answer = await fetch(new URL(url.pathname + url.search, serviceUrl), {
          redirect: 'error',
          signal: AbortSignal.timeout(timeoutMs),
        });
        const body = Buffer.from(await answer.arrayBuffer());
        return send(res, answer.status, answer.headers.get('content-type') ?? plain, body);
      } catch {
        return send(res, 502, plain, 'The service does not answer. Try again.');
      }
    }

    if (!Object.hasOwn(files, url.pathname)) return send(res, 404, plain, 'Not found');
    const [name, type] = files[url.pathname];
    return send(res, 200, type, await readFile(new URL(name, import.meta.url)));
  });
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3001);
  const app = createApp({ serviceUrl: process.env.SERVICE_URL });
  app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
}
