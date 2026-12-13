import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import type { AddressInfo } from 'node:net';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createProxy, route } from './server.mts';

interface Seen {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
  bodyBytes: number;
}

/** A fake backend that records what reached it and answers per path. */
function fakeUpstream(name: string) {
  const seen: Seen[] = [];
  const server = http.createServer((req: IncomingMessage, res: ServerResponse) => {
    let bodyBytes = 0;
    req.on('data', (chunk: Buffer) => { bodyBytes += chunk.length; });
    req.on('end', () => {
      seen.push({ method: req.method ?? '', url: req.url ?? '', headers: req.headers, bodyBytes });
      const path = (req.url ?? '').split('?')[0];
      if (path.endsWith('/redirect')) {
        res.writeHead(302, { Location: 'https://accounts.example.com/o/oauth2/auth?x=1' });
        res.end();
      } else if (path.endsWith('/cookies')) {
        res.setHeader('Set-Cookie', [
          'access=a; Path=/; HttpOnly; Secure; SameSite=Lax',
          'refresh=r; Path=/auth/refresh; HttpOnly; Secure; SameSite=Lax',
          'oidc_tx=t; Path=/auth/callback; HttpOnly; Secure; SameSite=Lax',
        ]);
        res.end('ok');
      } else if (path.endsWith('/hop')) {
        res.writeHead(200, { Connection: 'close, X-Private', 'X-Private': 'secret', 'Keep-Alive': 'timeout=5', ETag: '"v1"' });
        res.end('ok');
      } else if (path.endsWith('/slow')) {
        // Never answers: the proxy's timeout must fire.
      } else if (path.endsWith('/fail')) {
        res.writeHead(503);
        res.end('down');
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ upstream: name, url: req.url }));
      }
    });
  });
  return { server, seen };
}

function listen(server: http.Server): Promise<URL> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      resolve(new URL(`http://127.0.0.1:${port}`));
    });
  });
}

function close(server: http.Server): Promise<void> {
  server.closeAllConnections();
  return new Promise((resolve) => server.close(() => resolve()));
}

interface Reply {
  status: number;
  headers: http.IncomingHttpHeaders;
  rawHeaders: string[];
  body: string;
}

function request(base: URL, path: string, init: { method?: string; headers?: http.OutgoingHttpHeaders; body?: Buffer | string } = {}): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const req = http.request(new URL(path, base), { method: init.method ?? 'GET', headers: init.headers, agent: false }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, rawHeaders: res.rawHeaders, body: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
    req.end(init.body);
  });
}

/** Sends a request line verbatim, for targets http.request would normalise. */
function rawRequest(base: URL, requestLine: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.connect(Number(base.port), base.hostname, () => {
      socket.write(`${requestLine}\r\nHost: app.example\r\nConnection: close\r\n\r\n`);
    });
    let data = '';
    socket.on('data', (c: Buffer) => { data += c.toString(); });
    socket.on('end', () => resolve(data));
    socket.on('error', reject);
  });
}

describe('route', () => {
  test('sends each path family to its service, and nothing else anywhere', () => {
    assert.equal(route('/auth/login'), 'auth');
    assert.equal(route('/auth/refresh'), 'auth');
    assert.equal(route('/.well-known/jwks.json'), 'auth');
    assert.equal(route('/api/v1/document'), 'persistence');
    assert.equal(route('/push/subscribe'), 'persistence');
    for (const path of ['/', '/index.html', '/auth', '/authx/login', '/api', '/healthz', '/.well-known/acme-challenge/x', '/.well-known/jwks.json.bak', '/svc/test']) {
      assert.equal(route(path), null, path);
    }
  });
});

describe('rate-limit token', () => {
  const upstream = fakeUpstream('auth');
  let origin: URL;

  before(async () => { origin = await listen(upstream.server); });
  after(async () => { await close(upstream.server); });

  async function through(proxyToken: string | undefined, headers: http.OutgoingHttpHeaders) {
    const proxy = createProxy({ authOrigin: origin, persistenceOrigin: origin, proxyToken, log: () => {} });
    const base = await listen(proxy);
    try {
      await request(base, '/auth/me', { headers });
      return upstream.seen.at(-1)!.headers;
    } finally {
      await close(proxy);
    }
  }

  test('with a token, names the client from the rightmost X-Forwarded-For entry', async () => {
    const seen = await through('s3cret', { 'X-Forwarded-For': '203.0.113.7, 198.51.100.9' });
    assert.equal(seen['x-service-proxy-token'], 's3cret');
    assert.equal(seen['x-service-proxy-client'], '198.51.100.9');
  });

  test('replaces whatever a client sent in those headers', async () => {
    const seen = await through('s3cret', {
      'X-Forwarded-For': '198.51.100.9',
      'X-Service-Proxy-Token': 'forged',
      'X-Service-Proxy-Client': '203.0.113.66',
    });
    assert.equal(seen['x-service-proxy-token'], 's3cret');
    assert.equal(seen['x-service-proxy-client'], '198.51.100.9');
  });

  test('without a token, sends neither header, and still strips a client\'s', async () => {
    const seen = await through(undefined, {
      'X-Forwarded-For': '198.51.100.9',
      'X-Service-Proxy-Token': 'forged',
      'X-Service-Proxy-Client': '203.0.113.66',
    });
    assert.equal(seen['x-service-proxy-token'], undefined);
    assert.equal(seen['x-service-proxy-client'], undefined);
  });
});

describe('proxy', () => {
  const auth = fakeUpstream('auth');
  const persistence = fakeUpstream('persistence');
  const logs: string[] = [];
  let proxy: http.Server;
  let base: URL;
  let deadOrigin: URL;

  before(async () => {
    const authOrigin = await listen(auth.server);
    const persistenceOrigin = await listen(persistence.server);
    // A port with nothing listening, for the 502 test.
    const probe = http.createServer();
    deadOrigin = await listen(probe);
    await close(probe);
    proxy = createProxy({ authOrigin, persistenceOrigin, timeoutMs: 300, log: (line) => logs.push(line) });
    base = await listen(proxy);
  });

  after(async () => {
    await close(proxy);
    await close(auth.server);
    await close(persistence.server);
  });

  test('routes to the right upstream with path and query unchanged', async () => {
    const a = await request(base, '/auth/me?x=1&y=%20');
    assert.deepEqual(JSON.parse(a.body), { upstream: 'auth', url: '/auth/me?x=1&y=%20' });
    const j = await request(base, '/.well-known/jwks.json');
    assert.equal(JSON.parse(j.body).upstream, 'auth');
    const d = await request(base, '/api/v1/document');
    assert.equal(JSON.parse(d.body).upstream, 'persistence');
    const p = await request(base, '/push/public-key');
    assert.equal(JSON.parse(p.body).upstream, 'persistence');
  });

  test('answers 404 itself for paths it does not serve', async () => {
    const before = auth.seen.length + persistence.seen.length;
    for (const path of ['/', '/healthz', '/svc/test', '/authx']) {
      const r = await request(base, path);
      assert.equal(r.status, 404, path);
    }
    assert.equal(auth.seen.length + persistence.seen.length, before);
  });

  test('rejects dot segments instead of letting them escape a route', async () => {
    const before = auth.seen.length + persistence.seen.length;
    for (const target of ['/api/../auth/admin/users', '/api/%2e%2e/auth/admin/users', '/auth/./me']) {
      const reply = await rawRequest(base, `GET ${target} HTTP/1.1`);
      assert.match(reply, /^HTTP\/1\.1 400 /, target);
    }
    assert.equal(auth.seen.length + persistence.seen.length, before);
  });

  test('rewrites Host to the upstream and sets the forwarding headers', async () => {
    await request(base, '/auth/me', {
      headers: {
        Host: 'app.shorinjikempo.net',
        'X-Forwarded-Host': 'app.shorinjikempo.net',
        'X-Forwarded-Proto': 'http',
        'X-Real-IP': '198.51.100.1',
        Forwarded: 'for=198.51.100.2',
      },
    });
    const seen = auth.seen.at(-1)!;
    assert.equal(seen.headers.host, `127.0.0.1:${(auth.server.address() as AddressInfo).port}`);
    assert.equal(seen.headers['x-forwarded-host'], 'app.shorinjikempo.net');
    assert.equal(seen.headers['x-forwarded-proto'], 'https');
    assert.equal(seen.headers['x-real-ip'], undefined);
    assert.equal(seen.headers.forwarded, undefined);
  });

  test('forwards only the rightmost X-Forwarded-For entry: the one LiteSpeed added', async () => {
    // What LiteSpeed delivers when the client sent its own header.
    await request(base, '/auth/me', { headers: { 'X-Forwarded-For': '203.0.113.7, 203.0.113.7,176.10.146.125' } });
    assert.equal(auth.seen.at(-1)!.headers['x-forwarded-for'], '176.10.146.125');
  });

  test('falls back to the socket address without X-Forwarded-For', async () => {
    await request(base, '/auth/me');
    assert.equal(auth.seen.at(-1)!.headers['x-forwarded-for'], '127.0.0.1');
  });

  test('falls back to the socket address when the rightmost entry is not an IP', async () => {
    await request(base, '/auth/me', { headers: { 'X-Forwarded-For': '203.0.113.7, unknown' } });
    assert.equal(auth.seen.at(-1)!.headers['x-forwarded-for'], '127.0.0.1');
  });

  test('passes cookies and authorization upstream', async () => {
    await request(base, '/api/v1/document', { headers: { Cookie: 'access=a; refresh=r', Authorization: 'Bearer t' } });
    const seen = persistence.seen.at(-1)!;
    assert.equal(seen.headers.cookie, 'access=a; refresh=r');
    assert.equal(seen.headers.authorization, 'Bearer t');
  });

  test('strips hop-by-hop request headers, including those named in Connection', async () => {
    await request(base, '/auth/me', { headers: { Connection: 'X-Secret', 'X-Secret': 's', TE: 'trailers', 'Proxy-Authorization': 'p', Upgrade: 'websocket' } });
    const seen = auth.seen.at(-1)!;
    assert.equal(seen.headers['x-secret'], undefined);
    assert.equal(seen.headers.te, undefined);
    assert.equal(seen.headers['proxy-authorization'], undefined);
    assert.equal(seen.headers.upgrade, undefined);
  });

  test('strips hop-by-hop response headers and keeps the rest', async () => {
    const r = await request(base, '/auth/hop');
    assert.equal(r.status, 200);
    assert.equal(r.headers['x-private'], undefined);
    assert.equal(r.headers['keep-alive'], undefined);
    assert.equal(r.headers.etag, '"v1"');
  });

  test('keeps every Set-Cookie header', async () => {
    const r = await request(base, '/auth/cookies');
    assert.deepEqual(r.headers['set-cookie'], [
      'access=a; Path=/; HttpOnly; Secure; SameSite=Lax',
      'refresh=r; Path=/auth/refresh; HttpOnly; Secure; SameSite=Lax',
      'oidc_tx=t; Path=/auth/callback; HttpOnly; Secure; SameSite=Lax',
    ]);
  });

  test('does not follow redirects', async () => {
    const r = await request(base, '/auth/redirect');
    assert.equal(r.status, 302);
    assert.equal(r.headers.location, 'https://accounts.example.com/o/oauth2/auth?x=1');
  });

  test('streams a request body through whole', async () => {
    const body = Buffer.alloc(5 * 1024 * 1024, 7);
    const r = await request(base, '/api/v1/document', { method: 'PUT', body, headers: { 'Content-Type': 'application/json' } });
    assert.equal(r.status, 200);
    const seen = persistence.seen.at(-1)!;
    assert.equal(seen.method, 'PUT');
    assert.equal(seen.bodyBytes, body.length);
  });

  test('passes an upstream 5xx through and logs it', async () => {
    logs.length = 0;
    const r = await request(base, '/api/fail');
    assert.equal(r.status, 503);
    assert.equal(r.body, 'down');
    assert.equal(logs.length, 1);
    assert.match(logs[0], / 503 GET \/api\/fail from persistence /);
  });

  test('answers 504 when the upstream does not answer in time', async () => {
    logs.length = 0;
    const r = await request(base, '/auth/slow?code=SECRET');
    assert.equal(r.status, 504);
    assert.equal(r.body, 'Gateway Timeout');
    assert.equal(logs.length, 1);
    assert.doesNotMatch(logs[0], /SECRET/);
  });

  test('answers 502 without details when the upstream is down', async () => {
    const dead = createProxy({ authOrigin: deadOrigin, persistenceOrigin: deadOrigin, log: (line) => logs.push(line) });
    const deadBase = await listen(dead);
    try {
      logs.length = 0;
      const r = await request(deadBase, '/auth/login?code=SECRET', { headers: { Cookie: 'refresh=SECRET', Authorization: 'Bearer SECRET' } });
      assert.equal(r.status, 502);
      assert.equal(r.body, 'Bad Gateway');
      assert.equal(logs.length, 1);
      assert.match(logs[0], / 502 GET \/auth\/login auth ECONNREFUSED /);
      assert.doesNotMatch(logs[0], /SECRET/);
    } finally {
      await close(dead);
    }
  });
});
