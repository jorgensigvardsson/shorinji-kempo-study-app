// Reads the backend origins and starts the proxy.
//
// On the web host the origins come from origins.json in the app root, which
// the deploy workflows write from the Bicep deployment's outputs, so a changed
// Azure hostname reaches the proxy with the deploy that changed it:
//
//   {"auth": "https://….azurecontainerapps.io", "persistence": "https://…",
//    "proxyToken": "…"}
//
// proxyToken is the secret shared with the backends' rate limiter (server.mts,
// ProxyConfig.proxyToken); it is optional, and the file is readable only by the
// hosting account. Without the file, AUTH_ORIGIN, PERSISTENCE_ORIGIN and
// SERVICE_PROXY_TOKEN are read from the environment, for running the proxy by
// hand and in the development stack.
//
// Under Passenger the port passed to listen() is ignored: Passenger hooks
// listen() and hands the app its own socket. PORT is only for running by hand
// and in the development stack, which also sets UPSTREAM_TIMEOUT_MS: its
// backends are compiled on demand, and a rebuild can outlast the default.

import { readFileSync } from 'node:fs';
import { createProxy } from './server.mts';

const ORIGINS_FILE = new URL('./origins.json', import.meta.url);

function parseOrigin(name: string, value: unknown): URL {
  if (typeof value !== 'string' || !value) throw new Error(`${name} is not set`);
  const url = new URL(value);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error(`${name} must be an http(s) origin`);
  if (url.pathname !== '/' || url.search || url.hash) throw new Error(`${name} must be an origin, without a path`);
  return url;
}

function readOrigins(): { auth: URL; persistence: URL; proxyToken: string | undefined; source: string } {
  let text: string;
  try {
    text = readFileSync(ORIGINS_FILE, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    return {
      auth: parseOrigin('AUTH_ORIGIN', process.env.AUTH_ORIGIN),
      persistence: parseOrigin('PERSISTENCE_ORIGIN', process.env.PERSISTENCE_ORIGIN),
      proxyToken: process.env.SERVICE_PROXY_TOKEN || undefined,
      source: 'environment',
    };
  }
  const json = JSON.parse(text) as Record<string, unknown>;
  return {
    auth: parseOrigin('origins.json "auth"', json.auth),
    persistence: parseOrigin('origins.json "persistence"', json.persistence),
    proxyToken: typeof json.proxyToken === 'string' && json.proxyToken ? json.proxyToken : undefined,
    source: 'origins.json',
  };
}

const origins = readOrigins();
// Whether the token is there, never the token itself.
console.error(`service proxy: auth → ${origins.auth.origin}, persistence → ${origins.persistence.origin}, ${origins.proxyToken ? 'with' : 'WITHOUT'} rate-limit token (from ${origins.source})`);

const timeoutMs = Number(process.env.UPSTREAM_TIMEOUT_MS) || undefined;

const server = createProxy({
  authOrigin: origins.auth,
  persistenceOrigin: origins.persistence,
  proxyToken: origins.proxyToken,
  timeoutMs,
});

server.listen(Number(process.env.PORT) || 3000);
