// The reverse proxy that puts the backends on the app's own origin. See
// NODE-PROXY.md for why it exists and how the web host routes requests to it.
//
// It forwards /auth/… and /.well-known/jwks.json to the auth service and
// /api/… and /push/… to persistence: the same table as the development stack's
// nginx (infrastructure/dev-proxy/nginx.conf). Paths are passed on unchanged,
// so the services, their cookie paths and the frontend need no prefix.
//
// Only erasable TypeScript syntax is used, so Node runs this file as is: no
// build step and no npm dependencies on the web host.

import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import type { IncomingHttpHeaders, IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';

export interface ProxyConfig {
  /** Origin of the auth service, e.g. https://sk-study-app-auth.….azurecontainerapps.io */
  authOrigin: URL;
  /** Origin of the persistence service. */
  persistenceOrigin: URL;
  /**
   * The secret shared with the backends' rate limiter. With it, each request
   * names its client (PROXY_CLIENT_HEADER), and the backends limit per client
   * instead of per web host. Without it, everybody behind the proxy shares one
   * limit. See backend/shared/ratelimit and NODE-PROXY.md, item 4.
   */
  proxyToken?: string;
  /** How long an upstream may stay silent before the request fails with 504. */
  timeoutMs?: number;
  /** Where the one line per failed request goes. */
  log?: (line: string) => void;
}

type Upstream = 'auth' | 'persistence';

// Must match ProxyTokenHeader and ProxyClientHeader in backend/shared/ratelimit.
export const PROXY_TOKEN_HEADER = 'x-service-proxy-token';
export const PROXY_CLIENT_HEADER = 'x-service-proxy-client';

/** Which service owns a path, or null when the proxy does not serve it. */
export function route(pathname: string): Upstream | null {
  if (pathname.startsWith('/auth/') || pathname === '/.well-known/jwks.json') return 'auth';
  if (pathname.startsWith('/api/') || pathname.startsWith('/push/')) return 'persistence';
  return null;
}

// RFC 9110 §7.6.1, plus the proxy-* family. Never forwarded in either direction.
const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'upgrade',
  'te',
  'trailer',
  'proxy-connection',
  'proxy-authenticate',
  'proxy-authorization',
]);

// Request headers the proxy sets itself, or that a client could use to lie
// about who it is. X-Real-IP in particular arrives from the client untouched.
const REPLACED_ON_REQUEST = new Set([
  PROXY_TOKEN_HEADER,
  PROXY_CLIENT_HEADER,
  'host',
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-real-ip',
  'forwarded',
]);

/** Header names listed in a Connection header are hop-by-hop too. */
function connectionTokens(value: string | string[] | undefined): Set<string> {
  const tokens = new Set<string>();
  for (const part of [value ?? []].flat()) {
    for (const token of part.split(',')) {
      const name = token.trim().toLowerCase();
      if (name) tokens.add(name);
    }
  }
  return tokens;
}

/**
 * The client's address. LiteSpeed appends the address it saw to
 * X-Forwarded-For, after anything the client sent itself, so only the
 * rightmost entry can be trusted. Without the header (a direct connection,
 * as in the tests) the socket address is the client.
 */
export function clientIP(req: IncomingMessage): string {
  const xff = req.headers['x-forwarded-for'];
  const joined = Array.isArray(xff) ? xff.join(',') : xff;
  if (joined) {
    const rightmost = joined.split(',').at(-1)?.trim() ?? '';
    if (net.isIP(rightmost)) return rightmost;
  }
  return req.socket.remoteAddress ?? '';
}

function upstreamRequestHeaders(req: IncomingMessage, upstream: URL, proxyToken: string | undefined): OutgoingHttpHeaders {
  const drop = connectionTokens(req.headers.connection);
  const headers: OutgoingHttpHeaders = {};
  for (const [name, value] of Object.entries(req.headers as IncomingHttpHeaders)) {
    if (value === undefined) continue;
    if (HOP_BY_HOP.has(name) || name.startsWith('proxy-') || drop.has(name)) continue;
    if (REPLACED_ON_REQUEST.has(name)) continue;
    headers[name] = value;
  }
  // The Azure name, never the incoming one: Container Apps routes on Host.
  headers.host = upstream.host;
  // Only the address this proxy vouches for. ACA's ingress appends ours after it.
  headers['x-forwarded-for'] = clientIP(req);
  headers['x-forwarded-proto'] = 'https';
  const publicHost = req.headers['x-forwarded-host'] ?? req.headers.host;
  if (typeof publicHost === 'string' && publicHost) headers['x-forwarded-host'] = publicHost;
  if (proxyToken) {
    headers[PROXY_TOKEN_HEADER] = proxyToken;
    headers[PROXY_CLIENT_HEADER] = clientIP(req);
  }
  return headers;
}

/** The upstream's response headers as a flat [name, value, …] list, so every Set-Cookie survives. */
function downstreamResponseHeaders(upstreamRes: IncomingMessage): string[] {
  const drop = connectionTokens(upstreamRes.headers.connection);
  const out: string[] = [];
  const raw = upstreamRes.rawHeaders;
  for (let i = 0; i < raw.length; i += 2) {
    const name = raw[i];
    const lower = name.toLowerCase();
    if (HOP_BY_HOP.has(lower) || lower.startsWith('proxy-') || drop.has(lower)) continue;
    out.push(name, raw[i + 1]);
  }
  return out;
}

/** True for a path with a "." or ".." segment, plain or percent-encoded. */
function hasDotSegment(pathname: string): boolean {
  return pathname.split('/').some((segment) => /^(\.|%2e){1,2}$/i.test(segment));
}

function plain(res: ServerResponse, status: number, text: string): void {
  if (res.headersSent) {
    res.destroy();
    return;
  }
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-store',
  });
  res.end(text);
}

export function createProxy(config: ProxyConfig): http.Server {
  const timeoutMs = config.timeoutMs ?? 60_000;
  const log = config.log ?? ((line: string) => console.error(line));
  const origins: Record<Upstream, URL> = { auth: config.authOrigin, persistence: config.persistenceOrigin };
  // Kept-alive connections save a TLS handshake to Azure on every request.
  const agents = {
    'https:': new https.Agent({ keepAlive: true }),
    'http:': new http.Agent({ keepAlive: true }),
  };

  function handle(req: IncomingMessage, res: ServerResponse): void {
    const started = Date.now();
    const method = req.method ?? 'GET';
    const target = req.url ?? '';
    // Only the path is ever logged: query strings carry OAuth codes and tickets.
    const pathname = target.split('?', 1)[0];
    const fail = (status: number, reason: string) => {
      log(`${new Date().toISOString()} ${status} ${method} ${pathname} ${reason} ${Date.now() - started}ms`);
      plain(res, status, http.STATUS_CODES[status] ?? 'Error');
    };

    if (!target.startsWith('/')) return fail(400, 'not origin-form');
    if (hasDotSegment(pathname)) return fail(400, 'dot segment');
    const upstream = route(pathname);
    if (!upstream) {
      req.resume();
      return plain(res, 404, 'Not Found');
    }

    const origin = origins[upstream];
    const transport = origin.protocol === 'https:' ? https : http;
    const upstreamReq = transport.request({
      protocol: origin.protocol,
      hostname: origin.hostname,
      port: origin.port || undefined,
      // SNI and the certificate check use the Azure name, like Host.
      servername: net.isIP(origin.hostname) ? undefined : origin.hostname,
      method,
      path: target,
      headers: upstreamRequestHeaders(req, origin, config.proxyToken),
      agent: agents[origin.protocol as 'https:' | 'http:'],
      timeout: timeoutMs,
    });

    let timedOut = false;
    upstreamReq.on('timeout', () => {
      timedOut = true;
      upstreamReq.destroy(new Error('upstream timeout'));
    });

    upstreamReq.on('response', (upstreamRes) => {
      const status = upstreamRes.statusCode ?? 502;
      if (status >= 500) log(`${new Date().toISOString()} ${status} ${method} ${pathname} from ${upstream} ${Date.now() - started}ms`);
      // Redirects (the OAuth 302s) go to the browser untouched: never followed.
      res.writeHead(status, upstreamRes.statusMessage, downstreamResponseHeaders(upstreamRes));
      upstreamRes.pipe(res);
      upstreamRes.on('error', () => res.destroy());
      upstreamRes.on('aborted', () => res.destroy());
    });

    upstreamReq.on('error', (err) => {
      if (res.writableEnded) return;
      if (timedOut) return fail(504, `${upstream} timed out`);
      const code = (err as NodeJS.ErrnoException).code ?? err.message;
      fail(502, `${upstream} ${code}`);
    });

    // The client went away: stop talking to the upstream on its behalf.
    res.on('close', () => {
      if (!res.writableFinished) upstreamReq.destroy();
    });
    req.on('error', () => upstreamReq.destroy());

    // Bodies are streamed, never buffered: documents can be large.
    req.pipe(upstreamReq);
  }

  // No backend speaks WebSocket, so upgrades are not supported: the Upgrade
  // header is hop-by-hop and is dropped like the others.
  const server = http.createServer(handle);
  server.on('close', () => {
    agents['https:'].destroy();
    agents['http:'].destroy();
  });
  return server;
}
