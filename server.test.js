import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { createApp } from './server.js';

async function listen(t, server) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return `http://127.0.0.1:${server.address().port}`;
}

// A stand-in of the service. It records each path that it gets.
async function start(t, handler, options = {}) {
  const seen = [];
  const serviceUrl = await listen(t, createServer((req, res) => {
    seen.push(req.url);
    handler(req, res);
  }));
  return { web: await listen(t, createApp({ serviceUrl, ...options })), seen };
}

const good = (req, res) => res.setHeader('content-type', 'application/json').end('{"result":5}');

// fetch removes dot segments before it sends, so send the raw path.
const rawStatus = (base, path) => new Promise((resolve, reject) => {
  const { hostname, port } = new URL(base);
  request({ hostname, port, path }, (res) => {
    res.resume();
    resolve(res.statusCode);
  }).on('error', reject).end();
});

test('serves the page and its module', async (t) => {
  const { web } = await start(t, good);
  const page = await fetch(web);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Add two numbers/);
  const code = await fetch(`${web}/calculator.js`);
  assert.match(code.headers.get('content-type'), /javascript/);
});

test('sends a call on, only to the set address', async (t) => {
  const { web, seen } = await start(t, good);
  const res = await fetch(`${web}/api/sum?a=2&b=3`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { result: 5 });
  assert.equal(await rawStatus(web, '//other.invalid/api/sum'), 200);
  assert.deepEqual(seen, ['/api/sum?a=2&b=3', '/api/sum']);
});

test('gives 502 when the service is too slow or drops the call', async (t) => {
  for (const handler of [() => {}, (req) => req.socket.destroy()]) {
    const { web } = await start(t, handler, { timeoutMs: 100 });
    const res = await fetch(`${web}/api/sum?a=1&b=1`);
    assert.equal(res.status, 502);
    assert.equal(await res.text(), 'The service does not answer. Try again.');
  }
});

test('sends nothing on for a path outside /api/', async (t) => {
  const { web, seen } = await start(t, good);
  for (const path of ['/other', '/api', '/api/../secret', '/api/%2e%2e/secret']) {
    assert.equal(await rawStatus(web, path), 404, path);
  }
  assert.deepEqual(seen, []);
});

test('refuses a method that is not GET', async (t) => {
  const { web, seen } = await start(t, good);
  assert.equal((await fetch(`${web}/api/sum`, { method: 'POST' })).status, 405);
  assert.deepEqual(seen, []);
});

test('the page has a button that clears the form', async (t) => {
  const { web } = await start(t, good);
  assert.match(await (await fetch(web)).text(), /<button type="reset">Clear<\/button>/);
});
